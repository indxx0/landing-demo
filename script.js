// Конфигурация отправки заявок в Telegram.
// По умолчанию отключено (режим демо-заглушки), чтобы токен не хранился в публичном репозитории.
// В рабочем проекте можно указать URL вашего серверного webhook-обработчика или Telegram Bot API.
const TG_WEBHOOK_ENABLED = false;
const TG_WEBHOOK_URL = "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage";
const TG_CHAT_ID = "<YOUR_CHAT_ID>";

document.addEventListener("DOMContentLoaded", () => {
  // 1. Мобильное меню
  const burgerBtn = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");

  if (burgerBtn && navMenu) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Аккордеон FAQ
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  // 3. Автоподстановка выбранной услуги в форму
  const serviceInput = document.getElementById("clientService");
  const bookingSection = document.getElementById("booking");
  document.querySelectorAll(".select-service").forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-service") || "";
      if (serviceInput) {
        serviceInput.value = selected;
      }
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: "smooth" });
      }
      setTimeout(() => {
        document.getElementById("clientName")?.focus();
      }, 450);
    });
  });

  // 4. Обработка формы заявки
  const form = document.getElementById("bookingForm");
  const statusEl = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  if (form && statusEl && submitBtn) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("clientName").value.trim();
      const phone = document.getElementById("clientPhone").value.trim();
      const car = document.getElementById("clientCar").value.trim();
      const service = document.getElementById("clientService").value.trim() || "Не указана";

      const messageText = [
        "🔧 Новая заявка с сайта «Гараж 24»",
        `• Имя: ${name}`,
        `• Телефон: ${phone}`,
        `• Авто: ${car}`,
        `• Услуга: ${service}`,
      ].join("\n");

      submitBtn.disabled = true;
      submitBtn.textContent = "Отправка...";
      statusEl.className = "form-status";

      try {
        if (TG_WEBHOOK_ENABLED) {
          const response = await fetch(TG_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: TG_CHAT_ID,
              text: messageText,
            }),
          });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          statusEl.textContent = "✅ Заявка успешно отправлена в Telegram! Мастер свяжется с вами в течение 10 минут.";
        } else {
          // Имитация сетевой задержки в демо-режиме
          await new Promise((resolve) => setTimeout(resolve, 400));
          statusEl.innerHTML =
            `✅ <strong>Демо-заявка сформирована!</strong> (Отправка в Telegram отключена в настройках демо).<br>` +
            `Клиент: <b>${escapeHtml(name)}</b> (${escapeHtml(phone)}), авто: <b>${escapeHtml(car)}</b>, услуга: <b>${escapeHtml(service)}</b>.`;
        }
        statusEl.classList.add("is-visible", "is-success");
        form.reset();
      } catch (err) {
        statusEl.textContent = `❌ Ошибка отправки (${err.message}). Проверьте настройки webhook.`;
        statusEl.classList.add("is-visible", "is-error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить заявку";
      }
    });
  }
});

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
