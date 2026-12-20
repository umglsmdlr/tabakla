// İletişim formu: JavaScript ile doğrulama, alan yanında hata mesajları,
// localStorage'da taslak saklama ve mesajı fetch ile e-postaya gönderme.
(function setupContactForm() {
  const DRAFT_KEY = "tabakla-iletisim-taslak";
  // Mesajlar Web3Forms servisi aracılığıyla site sahibinin e-postasına iletilir.
  // Bu anahtar herkese açık olacak şekilde tasarlanmıştır; yalnızca mesajın hangi
  // adrese gideceğini belirtir.
  const SEND_URL = "https://api.web3forms.com/submit";
  const ACCESS_KEY = "d0da776f-aff6-4a89-8ba3-70a9b864fd14";
  const MESSAGE_MAX = 500;

  const form = document.getElementById("iletisim-formu");
  const successBox = document.getElementById("form-basari");
  const sendError = document.getElementById("gonderim-hata");
  const submitButton = document.getElementById("gonder-butonu");
  const botField = form.querySelector(".bot-field");
  const draftNote = document.getElementById("taslak-notu");
  const messageCounter = document.getElementById("mesaj-sayac");

  const fields = {
    ad: document.getElementById("ad"),
    eposta: document.getElementById("eposta"),
    konu: document.getElementById("konu"),
    mesaj: document.getElementById("mesaj"),
    onay: document.getElementById("onay")
  };

  const NAME_PATTERN = /^[\p{L}\s'.-]+$/u;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Her alan için hata mesajı döndürür; sorun yoksa boş metin döner
  const validators = {
    ad(value) {
      const name = value.trim();
      if (!name) return "Adını yazmalısın.";
      if (name.length < 2) return "Ad en az 2 karakter olmalı.";
      if (!NAME_PATTERN.test(name)) return "Ad yalnızca harf içermeli.";
      return "";
    },
    eposta(value) {
      const email = value.trim();
      if (!email) return "E-posta adresini yazmalısın.";
      if (!EMAIL_PATTERN.test(email)) return "Geçerli bir e-posta yaz (ör. ad@ornek.com).";
      return "";
    },
    konu(value) {
      return value ? "" : "Bir konu seçmelisin.";
    },
    mesaj(value) {
      const message = value.trim();
      if (!message) return "Mesajını yazmalısın.";
      if (message.length < 20) return `Mesaj en az 20 karakter olmalı (şu an ${message.length}).`;
      if (message.length > MESSAGE_MAX) return `Mesaj en fazla ${MESSAGE_MAX} karakter olabilir.`;
      return "";
    },
    onay(_value, input) {
      return input.checked ? "" : "Devam etmek için onay kutusunu işaretlemelisin.";
    }
  };

  const touchedFields = new Set();

  function showFieldError(name, message) {
    const input = fields[name];
    const wrapper = input.closest(".field");
    const errorElement = document.getElementById(`${name}-hata`);

    errorElement.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
    wrapper.classList.toggle("is-invalid", Boolean(message));
    wrapper.classList.toggle("is-valid", !message && name !== "onay");
  }

  function validateField(name) {
    const input = fields[name];
    const message = validators[name](input.value, input);
    showFieldError(name, message);
    return !message;
  }

  function updateCounter() {
    messageCounter.textContent = `${fields.mesaj.value.length} / ${MESSAGE_MAX}`;
  }

  // ---------- Taslak ----------
  let draftTimer = null;

  function saveDraft() {
    const draft = {
      ad: fields.ad.value,
      eposta: fields.eposta.value,
      konu: fields.konu.value,
      mesaj: fields.mesaj.value
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      draftNote.textContent = "Taslak kaydedildi";
    } catch (error) {
      draftNote.textContent = "";
    }
  }

  function restoreDraft() {
    let draft = null;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    } catch (error) {
      draft = null;
    }
    if (!draft || typeof draft !== "object") return;

    let restored = false;
    ["ad", "eposta", "konu", "mesaj"].forEach((name) => {
      if (typeof draft[name] === "string" && draft[name]) {
        fields[name].value = draft[name];
        restored = true;
      }
    });
    if (restored) draftNote.textContent = "Önceki taslağın geri yüklendi";
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (error) {
      // Silinemese de sorun değil
    }
  }

  // ---------- Olaylar ----------
  form.addEventListener("input", (event) => {
    const name = event.target.name;
    if (!(name in fields)) return;

    if (name === "mesaj") updateCounter();
    if (touchedFields.has(name)) validateField(name);

    successBox.hidden = true;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 400);
  });

  // Kullanıcı bir alandan çıkınca o alanı kontrol et
  form.addEventListener("focusout", (event) => {
    const name = event.target.name;
    if (!(name in fields) || name === "onay") return;
    if (event.target.value === "" && !touchedFields.has(name)) return;
    touchedFields.add(name);
    validateField(name);
  });

  form.addEventListener("change", (event) => {
    if (event.target.name === "onay" || event.target.name === "konu") {
      touchedFields.add(event.target.name);
      validateField(event.target.name);
    }
  });

  const SUBJECT_NAMES = {
    tabak: "Tabak önerisi",
    hata: "Hata bildirimi",
    soru: "Soru",
    diger: "Diğer"
  };

  // Mesajı fetch ile gönderir; başarısız olursa hata fırlatır
  async function sendMessage() {
    if (!ACCESS_KEY) {
      throw new Error("İletişim formu henüz ayarlanmadı.");
    }
    const topic = SUBJECT_NAMES[fields.konu.value] || fields.konu.value;
    const response = await fetch(SEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: `Tabakla: ${topic}`,
        from_name: "Tabakla iletişim formu",
        name: fields.ad.value.trim(),
        email: fields.eposta.value.trim(),
        konu: topic,
        message: fields.mesaj.value.trim(),
        botcheck: botField.checked
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(result.message || `Sunucu yanıt vermedi (HTTP ${response.status})`);
    }
  }

  function setSending(isSending) {
    submitButton.disabled = isSending;
    submitButton.textContent = isSending ? "Gönderiliyor…" : "Gönder";
    form.setAttribute("aria-busy", String(isSending));
  }

  function resetForm() {
    form.reset();
    clearDraft();
    touchedFields.clear();
    Object.keys(fields).forEach((fieldName) => {
      const wrapper = fields[fieldName].closest(".field");
      wrapper.classList.remove("is-valid", "is-invalid");
      fields[fieldName].removeAttribute("aria-invalid");
    });
    updateCounter();
    draftNote.textContent = "";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    sendError.hidden = true;

    const fieldNames = Object.keys(fields);
    fieldNames.forEach((name) => touchedFields.add(name));
    const results = fieldNames.map((name) => validateField(name));
    const firstInvalidIndex = results.indexOf(false);

    if (firstInvalidIndex !== -1) {
      fields[fieldNames[firstInvalidIndex]].focus();
      successBox.hidden = true;
      return;
    }

    // Kullanıcının adı ekrana textContent ile yazılır (innerHTML kullanılmaz)
    const name = fields.ad.value.trim();
    const email = fields.eposta.value.trim();

    setSending(true);
    try {
      await sendMessage();
      successBox.textContent = `Teşekkürler ${name}! Mesajın bize ulaştı, en kısa sürede ${email} adresine dönüş yapacağız.`;
      successBox.hidden = false;
      resetForm();
      successBox.focus();
    } catch (error) {
      // Hata olursa yazılanlar silinmez, kullanıcı tekrar deneyebilir
      sendError.textContent = `Mesaj gönderilemedi: ${error.message} Biraz sonra tekrar dene.`;
      sendError.hidden = false;
      successBox.hidden = true;
    } finally {
      setSending(false);
    }
  });

  successBox.tabIndex = -1;
  restoreDraft();
  updateCounter();
})();
