// Existing public inquiry form: client-side email composition only.
// No endpoint, upload, mailbox send, browser storage or technical-data transfer.
(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  var compose = document.getElementById('compose-inquiry');
  var status = document.getElementById('form-status');
  if (!form || !compose || !status) return;
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  function value(id) { return document.getElementById(id).value.trim(); }
  function feedback(message, error) {
    status.hidden = false;
    status.textContent = message;
    status.classList.toggle('is-error', Boolean(error));
  }
  if (new URLSearchParams(window.location.search).get('service') === 'RCS') {
    document.getElementById('inquiry-type').value = 'Rapid Component Solutions (RCS)';
  }
  compose.disabled = false;
  compose.addEventListener('click', function () {
    if (!form.reportValidity()) return;
    if (value('website')) return;
    var details = [
      ['Company', value('company')],
      ['Contact', value('first-name') + ' ' + value('last-name')],
      ['Business email', value('email')], ['Telephone', value('phone')],
      ['Inquiry type', value('inquiry-type')], ['Requested RCS service', value('rcs-service')],
      ['Non-sensitive component description', value('component-description')],
      ['Estimated production quantity', value('estimated-quantity')],
      ['Required delivery date', value('required-delivery')],
      ['Additional non-sensitive comments', value('message')]
    ];
    var body = details.map(function (row) { return row[0] + ': ' + (row[1] || 'Not specified'); }).join('\n');
    var mailto = 'mailto:andrew.goldman@uslcorporation.com?subject=' + encodeURIComponent('USL business inquiry — ' + value('inquiry-type')) + '&body=' + encodeURIComponent(body);
    if (mailto.length > 7500) {
      feedback('Please shorten your comments, or use the blank email link and include only non-sensitive commercial information.', true);
      return;
    }
    feedback('Your email application will open for review. Nothing has been submitted or sent by this website. If it does not open, use the blank email link below.', false);
    window.location.href = mailto;
  });
})();
