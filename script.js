document.addEventListener('DOMContentLoaded', () => {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const toast = document.getElementById('toast');
  const bookingForm = document.getElementById('booking-form');

  if (!burger || !nav || !toast || !bookingForm) {
    return;
  }

  const dateInput = bookingForm.querySelector('input[type="date"]');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (dateInput) {
    dateInput.min = tomorrow.toISOString().split('T')[0];
  }

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.classList.toggle('is-active', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.classList.remove('is-active');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    input.addEventListener('input', () => formatPhone(input));
  });

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(bookingForm);
    const name = formData.get('name');

    showToast(`Спасибо, ${name}! Мы свяжемся с вами для подтверждения экскурсии.`);
    bookingForm.reset();

    if (dateInput) {
      dateInput.min = tomorrow.toISOString().split('T')[0];
    }
  });
});

function formatPhone(input) {
  let digits = input.value.replace(/\D/g, '');

  if (digits.startsWith('8')) {
    digits = '7' + digits.slice(1);
  }
  if (!digits.startsWith('7') && digits.length > 0) {
    digits = '7' + digits;
  }

  digits = digits.slice(0, 11);

  let formatted = '';
  if (digits.length > 0) formatted += '+7';
  if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
  if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
  if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
  if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

  input.value = formatted;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 4000);
}
