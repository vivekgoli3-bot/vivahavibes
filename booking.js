'use strict';

(() => {
  const form = document.querySelector('#bookingForm');
  const fields = form.elements;
  const success = document.querySelector('#success');
  const openLink = success.querySelector('a');
  const recipient = openLink.href;
  const service = new URLSearchParams(location.search).get('service');
  if (service) {
    const option = [...fields.event.options].find(item => item.value.toLowerCase() === service.toLowerCase());
    if (option) fields.event.value = option.value;
  }

  function setToday() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    fields.date.min = local.toISOString().slice(0, 10);
  }
  setToday();
  fields.date.addEventListener('focus', setToday);
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    success.style.display = 'none';
    openLink.href = recipient;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    setToday();
    const data = {};
    for (const [key, value] of new FormData(form)) {
      data[key] = value.trim();
      if (!data[key]) fields[key].setCustomValidity('Please fill in this field.');
    }
    if (!/^\+?[\d ().-]+$/.test(data.phone) || !/^\d{7,15}$/.test(data.phone.replace(/\D/g, ''))) {
      fields.phone.setCustomValidity('Enter a valid phone number with 7 to 15 digits.');
    }
    if (!form.reportValidity()) return;
    const message = [
      '✨ VIVAHA VIBES — NEW ENQUIRY', '',
      'Name: ' + data.name,
      'WhatsApp / Phone: ' + data.phone,
      'Email: ' + data.email,
      'Event Date: ' + data.date,
      'Event Type / Service: ' + data.event,
      'Venue / City: ' + data.venue,
      '', 'Event Details:', data.message
    ].join('\n');
    openLink.href = recipient + '?text=' + encodeURIComponent(message);
    success.style.display = 'block';
    window.open(openLink.href, '_blank', 'noopener');
  });
})();
