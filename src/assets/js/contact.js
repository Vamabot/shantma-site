/* Contact form submission (Web3Forms) */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var status = document.getElementById('form-status');
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    var data = new FormData();
    data.append('access_key', '2b26896d-da88-4d50-b44a-d6ee296df709');
    data.append('name', form.elements.name.value);
    data.append('email', form.elements.email.value);
    data.append('telegram', form.elements.telegram.value);
    data.append('message', form.elements.message.value);
    data.append('subject', 'New message from shantma.com');

    try {
      var res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      var json = await res.json();
      if (!json.success) throw new Error('Submission was not accepted');
      status.textContent = "Message sent. I'll be in touch.";
      status.classList.add('is-ok');
      form.reset();
    } catch (err) {
      status.textContent = 'Something went wrong. Try emailing directly at contact@shantma.com.';
      status.classList.remove('is-ok');
    }

    status.hidden = false;
    btn.disabled = false;
    btn.textContent = 'Send message';
  });
})();
