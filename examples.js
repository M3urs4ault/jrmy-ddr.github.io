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

const dialogs = document.querySelectorAll('dialog')
for (const button of document.querySelectorAll('[data-demo]')) {
  const index = Number(button.dataset.demo)
  const dialog = dialogs[index]
  const field = dialog.querySelector('input,select')
  const output = dialog.querySelector('output')
  function update() {
    const query = field.value.trim().toLowerCase()
    output.value = index === 0 ? findService(query) :
      index === 1 ? findFountain(query) : categories[field.selectedIndex]
    // Each thumbnail mirrors the visitor's last local example.
    const preview = button.closest('article').querySelector('.art')
    if (index === 0) {
      const [title, office] = output.value.split('\n')[0].split(' — ')
      preview.querySelector('.query span').textContent = field.value.trim() || 'All services'
      preview.querySelector('.result').textContent = office ? title : 'No matches'
      preview.querySelector('.office').textContent = office || 'Try ID or Registrar'
    } else if (index === 1) {
      const match = fountains.find(([id]) => output.value.startsWith(id))
      preview.querySelector('.location').textContent = match
        ? match[0] + ' · ' + match[1].split(',')[0]
        : query ? 'No matches' : 'All fountains'
    } else {
      preview.querySelector('.report').textContent = field.value
      preview.querySelector('.suggestion').textContent = output.value.split(/ · | — /)[0]
    }
  }
  field.addEventListener('input', update)
  button.hidden = false
  button.addEventListener('click', () => {
    update()
    dialog.showModal()
    field.focus()
    if (field.type === 'text') field.select()
  })
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}


