// Small, offline examples based on the project guides. No live records.
const services = [
  'Lost ID replacement — Office of Student Services',
  'New ID — Office of Student Services',
  'Leave of absence — Registrar'
]
const fountains = [
  ['F-0001', 'Main Building, first-floor entrance near the admin office'],
  ['F-0002', 'Multipurpose Hall, beside the student lounge']
]
const categories = [
  'Leak or burst pipe · LP',
  'No water supply · NW',
  'Contaminated / Discolored Water · CW',
  'Choose manually — both water quality and leak terms matched.',
  'Choose manually — no category matched.'
]

function findService(query) {
  const matches = services.filter(item => item.toLowerCase().includes(query))
  return matches.join('\n') || 'No sample matches. Try “ID” or “Registrar”.'
}

function findFountain(query) {
  if (!query) return 'Try “main”, “lounge” or “F-0002”.'
  const match = fountains.find(([id, location]) =>
    id.toLowerCase() === query || location.toLowerCase().includes(query))
  return match ? match.join(' — ') : 'No fountain found. Try “lounge” or “F-0001”.'
}

function formatIPv4(value) {
  return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.')
}

function calculateSubnet(query, preview) {
  const [address, prefix, extra] = query.split('/')
  const octets = address.split('.')
  const validAddress = octets.length === 4 &&
    octets.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)
  preview.querySelector('.network span').textContent = query || 'Enter an address'
  const rows = preview.querySelector('.network div')
  if (extra !== undefined || !validAddress || !/^\d{1,2}$/.test(prefix) ||
      Number(prefix) < 1 || Number(prefix) > 30) {
    rows.textContent = 'Use IPv4 with /1 to /30'
    return 'Enter four numbers from 0 to 255 and a prefix from /1 to /30, e.g. 192.168.10.70/26.'
  }

  const ip = octets.reduce((value, part) => value * 256 + Number(part), 0)
  const size = 2 ** (32 - Number(prefix))
  const start = ip - ip % size
  const end = start + size - 1
  const network = formatIPv4(start)
  const broadcast = formatIPv4(end)
  rows.textContent = `Network     ${network}\nBroadcast   ${broadcast}\nHosts       ${size - 2}`
  return [
    `Network: ${network}`,
    `Broadcast: ${broadcast}`,
    `Subnet mask: ${formatIPv4(2 ** 32 - size)}`,
    `First usable: ${formatIPv4(start + 1)}`,
    `Last usable: ${formatIPv4(end - 1)}`,
    `Usable hosts: ${size - 2}`
  ].join('\n')
}

const dialogs = document.querySelectorAll('dialog')
for (const button of document.querySelectorAll('[data-demo]')) {
  const index = Number(button.dataset.demo)
  const dialog = dialogs[index]
  const field = dialog.querySelector('input,select')
  const output = dialog.querySelector('output')
  const preview = button.closest('article').querySelector('.art')
  function update() {
    const query = field.value.trim().toLowerCase()
    // Each thumbnail mirrors the visitor's last local example.
    if (index === 0) {
      output.value = findService(query)
      const [title, office] = output.value.split('\n')[0].split(' — ')
      preview.querySelector('.query span').textContent = field.value.trim() || 'All services'
      preview.querySelector('.result').textContent = office ? title : 'No matches'
      preview.querySelector('.office').textContent = office || 'Try ID or Registrar'
    } else if (index === 1) {
      output.value = findFountain(query)
      const match = fountains.find(([id]) => output.value.startsWith(id))
      preview.querySelector('.location').textContent = match
        ? match[0] + ' · ' + match[1].split(',')[0]
        : query ? 'No matches' : 'Search by ID or location'
    } else if (index === 2) {
      output.value = categories[field.selectedIndex]
      preview.querySelector('.report').textContent = field.value
      preview.querySelector('.suggestion').textContent = output.value.split(/ · | — /)[0]
    } else {
      output.value = calculateSubnet(query, preview)
    }
  }
  field.addEventListener('input', update)
  button.hidden = false
  button.addEventListener('click', () => {
    update()
    dialog.showModal()
    dialog.scrollTop = 0
    field.focus()
    if (field.type === 'text') field.select()
  })
  const first = dialog.querySelector('.close')
  const last = dialog.querySelector('summary')
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  })
  dialog.addEventListener('close', () => button.focus())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}

const copyButton = document.querySelector('#copy-email')
const statusText = document.querySelector('#copy-status')
const email = document.querySelector('a[href^="mailto:"]')
let feedbackTimer
copyButton.hidden = false
copyButton.addEventListener('click', async () => {
  clearTimeout(feedbackTimer)
  try {
    await navigator.clipboard.writeText(email.textContent.trim())
    statusText.textContent = 'Copied!'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    statusText.textContent = 'Email selected. Use your device’s Copy command.'
  }
  feedbackTimer = setTimeout(() => { statusText.textContent = '' }, 3500)
})
