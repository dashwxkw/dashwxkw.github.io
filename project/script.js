// Ждём полной загрузки DOM (структуры HTML) перед выполнением скрипта
document.addEventListener('DOMContentLoaded', function() {
  
  // Константа с URL API Web3Forms и вашим ключом доступа
  const FORM_ENDPOINT = "https://api.web3forms.com/submit";
  const WEB3FORMS_ACCESS_KEY = "72c1acd9-dbae-4fb6-a1f7-dfc4d92950f9";
  // Ключ для сохранения данных формы в localStorage
  const STORAGE_KEY = "drupalFormData:v1";
  
  // Логика выпадающих меню для планшетов (769px - 992px): первый клик открывает список, второй переходит по ссылке
  const dropdownItems = document.querySelectorAll('.nav-menu > li');

  dropdownItems.forEach(item => {
    const submenu = item.querySelector('.dropdown-menu');
    const mainLink = item.querySelector(':scope > a');

    if (submenu && mainLink) {
      mainLink.addEventListener('click', function(e) {
        if (window.innerWidth <= 992 && window.innerWidth > 768) {
          if (!item.classList.contains('active-dropdown')) {
            e.preventDefault();
            dropdownItems.forEach(other => {
              if (other !== item) {
                other.classList.remove('active-dropdown');
              }
            });
            item.classList.add('active-dropdown');
          }
        }
      });
    }
  });

  // Закрываем все выпадающие меню при клике вне меню
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-menu')) {
      dropdownItems.forEach(item => {
        item.classList.remove('active-dropdown');
      });
    }
  });

  // Подсветка активного пункта при выборе в меню
  const headerLinks = document.querySelectorAll('.nav-menu a, .mobile-nav-menu a');
  headerLinks.forEach(link => {
    link.addEventListener('click', function() {
      headerLinks.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Элементы для мобильного меню
  const mobileMenuToggle = document.querySelector('.mobile-menu-toggle'); // Кнопка гамбургер
  const mobileNavMenu = document.querySelector('.mobile-nav-menu'); // Само мобильное меню
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle'); // Кнопки подменю в мобильной версии

  // Обработчик для кнопки открытия/закрытия мобильного меню
  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', function() {
      mobileNavMenu.classList.toggle('active');
    });
  }

  // Обработчики для кнопок подменю в мобильной версии
  dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', function() {
      const submenu = this.nextElementSibling;
      const isActive = submenu.classList.contains('active');

      document.querySelectorAll('.dropdown-submenu').forEach(sm => {
        sm.classList.remove('active');
      });

      if (!isActive) {
        submenu.classList.add('active');
        this.classList.add('active');
      } else {
        this.classList.remove('active');
      }
    });
  });

  // Закрытие мобильного меню при клике на ссылку
  const navLinks = document.querySelectorAll('.mobile-nav-menu a');
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      mobileNavMenu.classList.remove('active');
      document.querySelectorAll('.dropdown-submenu').forEach(sm => {
        sm.classList.remove('active');
      });
      document.querySelectorAll('.dropdown-toggle').forEach(t => {
        t.classList.remove('active');
      });
    });
  });

  // Слайдер отзывов
  const reviewItems = document.querySelectorAll('.review-item');
  const prevBtn = document.querySelector('.review-prev');
  const nextBtn = document.querySelector('.review-next');
  const counter = document.querySelector('.review-counter');
  let currentIndex = 0;

  function showReview(index) {
    reviewItems.forEach((item, i) => {
      item.classList.remove('active');
      if (i === index) {
        item.classList.add('active');
      }
    });
    if (counter) {
      counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(reviewItems.length).padStart(2, '0')}`;
    }
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + reviewItems.length) % reviewItems.length;
      showReview(currentIndex);
    });

    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % reviewItems.length;
      showReview(currentIndex);
    });
  }

  // Аккордеон для FAQ
  document.querySelectorAll('.faq-question').forEach((question) => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });
      item.classList.toggle('active');
    });
  });

  // Плавная прокрутка для всех якорных ссылок (начинающихся с #)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        if (mobileNavMenu && mobileNavMenu.classList.contains('active')) {
          mobileNavMenu.classList.remove('active');
        }
      }
    });
  });

  // Работа с формой обратной связи через Web3Forms
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) {
    console.warn('Форма #contact-form не найдена');
    return;
  }

  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const consentCheckbox = document.getElementById('consent');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');

  if (!statusEl) {
    console.error('Элемент #form-status не найден в HTML!');
    return;
  }

  function saveToStorage() {
    try {
      const formData = {
        name: nameInput?.value || '',
        phone: phoneInput?.value || '',
        email: emailInput?.value || '',
        message: messageInput?.value || '',
        consent: consentCheckbox?.checked || false
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (e) {
      console.warn('Не удалось сохранить в localStorage:', e);
    }
  }

  function restoreFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      const data = JSON.parse(saved);
      if (nameInput) nameInput.value = data.name || '';
      if (phoneInput) phoneInput.value = data.phone || '';
      if (emailInput) emailInput.value = data.email || '';
      if (messageInput) messageInput.value = data.message || '';
      if (consentCheckbox) consentCheckbox.checked = data.consent || false;
    } catch (e) {
      console.warn('Не удалось восстановить из localStorage:', e);
    }
  }

  function clearFormAndStorage() {
    contactForm.reset();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn('Ошибка при очистке localStorage:', e);
    }
  }

  function validateForm() {
    hideStatus();

    if (!nameInput || !nameInput.value.trim()) {
      showStatus('Пожалуйста, укажите ваше имя', 'error');
      nameInput?.focus();
      return false;
    }

    if (!emailInput || !emailInput.value.trim()) {
      showStatus('Пожалуйста, укажите email', 'error');
      emailInput?.focus();
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value)) {
      showStatus('Пожалуйста, укажите корректный email', 'error');
      emailInput?.focus();
      return false;
    }

    if (phoneInput && phoneInput.value.trim()) {
      const phoneDigits = phoneInput.value.replace(/\D/g, '');
      if (phoneDigits.length < 6) {
        showStatus('Пожалуйста, укажите корректный номер телефона', 'error');
        phoneInput.focus();
        return false;
      }
    }

    if (!consentCheckbox || !consentCheckbox.checked) {
      showStatus('Необходимо согласие на обработку персональных данных', 'error');
      consentCheckbox?.focus();
      return false;
    }

    return true;
  }

  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = `form-status ${type}`;
    setTimeout(() => {
      statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }

  function hideStatus() {
    statusEl.className = 'form-status';
    statusEl.textContent = '';
  }

  contactForm.addEventListener('submit', async function(ev) {
    ev.preventDefault();

    if (!validateForm()) {
      return;
    }

    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'ОТПРАВКА...';
    submitBtn.disabled = true;
    showStatus('Отправка данных...', 'info');

    // Поля для Web3Forms API
    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: "Новая заявка на поддержку сайта (Drupal)",
      from_name: "Drupal-coder",
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput?.value.trim() || 'Не указан',
      message: messageInput?.value.trim() || 'Комментарий не указан',
      page_url: window.location.href
    };

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Сервер вернул ошибку: ${response.status}`);
      }

      showStatus('Спасибо! Ваша заявка успешно отправлена. Мы свяжемся с вами в ближайшее время.', 'success');
      clearFormAndStorage();

    } catch (error) {
      console.error('Ошибка отправки формы:', error);
      showStatus(`Ошибка отправки: ${error.message || 'Попробуйте позже'}`, 'error');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  if (nameInput) nameInput.addEventListener('input', saveToStorage);
  if (phoneInput) phoneInput.addEventListener('input', saveToStorage);
  if (emailInput) emailInput.addEventListener('input', saveToStorage);
  if (messageInput) messageInput.addEventListener('input', saveToStorage);
  if (consentCheckbox) consentCheckbox.addEventListener('change', saveToStorage);

  if (phoneInput) {
    phoneInput.addEventListener('input', function() {
      let value = this.value;
      if (value.includes('+')) {
        const parts = value.split('+');
        value = '+' + parts.join('').replace(/\D/g, '');
      } else {
        value = value.replace(/\D/g, '');
      }
      this.value = value;
    });
  }

  restoreFromStorage();
});