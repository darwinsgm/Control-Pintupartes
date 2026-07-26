/* Inicio de sesión temporal: el control de usuarios real se agregará con Supabase Auth. */
const loginForm = document.querySelector('#login-form');
const userSelect = document.querySelector('#usuario');
let selectedRole = 'inspector';

const usersByRole = {
  inspector: ['Inspector 1'],
  administrativo: ['Administrativo 1'],
};

function updateUserOptions() {
  userSelect.innerHTML = usersByRole[selectedRole]
    .map((user) => `<option value="${user}">${user}</option>`)
    .join('');
}

document.querySelectorAll('.role-option').forEach((button) => {
  button.addEventListener('click', () => {
    selectedRole = button.dataset.role;
    document.querySelector('.role-option.selected').classList.remove('selected');
    button.classList.add('selected');
    updateUserOptions();
  });
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sessionStorage.setItem('pintupartes_usuario', userSelect.value);
  sessionStorage.setItem('pintupartes_rol', selectedRole);
  window.location.href = selectedRole === 'inspector' ? 'registro.html' : 'administrativo.html';
});
