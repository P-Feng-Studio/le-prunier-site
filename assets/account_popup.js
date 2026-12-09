(function(){
  var self = document.getElementById('account-popup');
  var trigger = document.querySelector('.trigger-account');
  trigger.addEventListener('click', function(e) {
    e.preventDefault();
    self.toggle();
  });

  self.querySelector('.close').addEventListener('click', ()=>{self.hide()});

  self.addEventListener('keydown', function(e){
    if (e.which == 27) { //Exit
      self.hide();
    }
  });

  self.clickCloseHandler = (e)=> {
    if (e.target!=self && !self.contains(e.target) && e.target.id!="loading-overlay" && self.isOpen()) {
      self.hide();
    }
  };
  self.isOpen = () => {return self.classList.contains('open');};
  self.show = () => {
    $s.trapFocus(self);
    $s.showOverlay();
    self.classList.add('open');
    document.addEventListener('mousedown', self.clickCloseHandler);
  };
  self.hide = () => {
    $s.removeTrapFocus();
    $s.hideOverlay();
    self.classList.remove('open');
    document.removeEventListener('mousedown', self.clickCloseHandler);
  };
  self.toggle = function() {
    if (self.isOpen()) {
      self.hide();
    } else {
      if (!self.dataset.staticPopup) self.show();
    }
  }
  self.show();
})();

['#customer_login', '#customer-recover-password form', '#create_customer'].forEach(selector=>{
  var form = document.querySelector(selector);
  if (form) {
    if (!form.querySelector('[name="return_to"]')) {
      form.insertAdjacentHTML('beforeend', `
        <input type="hidden" name="checkout_url" value="${location.href}" />
        <input type="hidden" name="return_to" value="${location.href}" />
        `);
    }
    const submitHandler = (e)=>{
      e.preventDefault();
      document.querySelector(selector + ' .error-msg').innerHTML = '';
      $s.showLoadingOverlay();
      var fd = new FormData(form);
      fd.delete('checkout_url');
      fd.delete('return_to');
      var params = {
        "url": form.getAttribute('action')+'?sections=account_popup',
        "data": fd,
        "type": 'text',
        "success": function(data) {
          var parser = new DOMParser();
          var doc = parser.parseFromString(data, "text/html");
          var errmsg = doc.querySelector(selector + ' .error-msg');
          var successmsg = doc.querySelector(selector + ' .success-msg');
          var url = doc.querySelector('[rel="canonical"]').href;
          if (errmsg && errmsg.innerText.trim() != '') {
            document.querySelector(selector + ' .error-msg').innerHTML = errmsg.innerHTML;
            $s.hideLoadingOverlay();
          } else if (selector=='#customer-recover-password form' && successmsg && successmsg.innerText.trim()!='') {
            document.querySelector(selector + ' .success-msg').innerHTML = successmsg.innerHTML;
            document.querySelector(selector + ' .success-msg').style.display = '';
            document.querySelectorAll(selector + ' .field, ' + selector + ' .btn').forEach(x=>x.style.display = 'none');
            $s.hideLoadingOverlay();
          } else if (url.indexOf('/challenge')>-1 || url.indexOf('/account/login')>-1 || url.indexOf('/account/register')>-1) {
            form.removeEventListener('submit', submitHandler);
            form.submit();
          } else {
            var redirect = form.querySelector(selector +' [name="checkout_url"]');
            if (redirect && redirect.value) {
              location = redirect.value.trim();
            } else {
              location.reload();
            }
          }
        },
        "error": function(data) {
          form.removeEventListener('submit', submitHandler);
          form.submit();
        },
      };
      $s.post(params);
      
      return false;
    }
    if (document.getElementById('account-popup').dataset.allowAjax!='true') {
      const button = form.querySelector('[type="submit"]');
      button.setAttribute('disabled', true);
      Shopify.captcha.protect(form, ()=>{
        button.removeAttribute('disabled');
      });
      return;
    } else {
      form.addEventListener('submit', submitHandler);
    }
  
  }
});