/**
 * ABECON 2027 — Delegate Registration & Onboarding (Section 3.2)
 * 1. ABE-Exclusive 16-SUC dropdown & student verification fields
 * 2. Built-in Event ID photo upload with client-side 1:1 drag/zoom cropper & JPEG compression
 * 3. Dedicated Printed Event ID Nickname synced live with the 3D Event ID preview
 * 4. Automated confirmation email + Pre-Event PSABE Primer direct download
 * 5. Configurable Free Starter Tokens allocation from ABECON_CONFIG.registration
 */
(function () {
  'use strict';

  const form = document.getElementById('reg-form');
  if (!form) return;

  const regCfg = (window.ABECON_CONFIG && window.ABECON_CONFIG.registration) || {};
  const starterTokens = Number.isFinite(regCfg.starterTokens) ? regCfg.starterTokens : 100;
  const primerDownloadUrl = regCfg.primerDownloadUrl || '';
  const primerFileName = regCfg.primerFileName || 'ABECON-2027-PSABE-Primer.pdf';
  const participatingSucs = Array.isArray(regCfg.participatingSucs) && regCfg.participatingSucs.length
    ? regCfg.participatingSucs
    : [
        { code: 'USM', name: 'University of Southern Mindanao', region: 'Region XII — Host' },
        { code: 'CMU', name: 'Central Mindanao University', region: 'Region X' },
      ];

  /* -----------------------------------------------------------------------
     ELEMENT REFERENCES
     ----------------------------------------------------------------------- */
  const stepPanels = Array.from(form.querySelectorAll('[data-step-panel]'));
  const stepItems = Array.from(document.querySelectorAll('[data-step-indicator]'));
  const stepJumpBtns = Array.from(document.querySelectorAll('[data-step-jump]'));
  const stepperFill = document.getElementById('stepper-fill');
  const cardHead = document.getElementById('reg-card-head');
  const stepperEl = document.getElementById('reg-stepper');
  const reviewPanel = document.getElementById('reg-review-panel');
  const reviewEmail = document.getElementById('review-email');
  const changeEmailBtn = document.getElementById('review-change-email');
  const errorSummary = document.getElementById('reg-error-summary');
  const errorList = document.getElementById('reg-error-list');

  // Live Event ID Badge elements
  const passCard = document.getElementById('delegate-pass');
  const passStatusLabel = document.getElementById('pass-status-label');
  const passAvatar = document.getElementById('pass-avatar');
  const passAvatarImg = document.getElementById('pass-avatar-img');
  const passNickname = document.getElementById('pass-nickname');
  const passFullname = document.getElementById('pass-fullname');
  const passSub = document.getElementById('pass-sub');
  const passStudentNo = document.getElementById('pass-student-no');
  const passId = document.getElementById('pass-id');
  const passQr = document.getElementById('pass-qr');

  // Step 1 inputs (ABE Student Verification)
  const firstNameInput = document.getElementById('reg-first-name');
  const lastNameInput = document.getElementById('reg-last-name');
  const sucSelect = document.getElementById('reg-suc');
  const studentIdInput = document.getElementById('reg-student-id');
  const yearLevelSelect = document.getElementById('reg-year-level');
  const emailInput = document.getElementById('reg-email');
  const emailValidBadge = document.getElementById('email-valid-badge');
  const mobileInput = document.getElementById('reg-mobile');

  // Step 2 inputs (Event ID Nickname + Photo Cropper + Shirt Size)
  const nicknameInput = document.getElementById('reg-nickname');
  const nicknameCounter = document.getElementById('nickname-counter');
  const photoInput = document.getElementById('reg-photo-input');
  const photoDataInput = document.getElementById('reg-photo-data');
  const photoDropzone = document.getElementById('photo-dropzone');
  const photoCropper = document.getElementById('photo-cropper');
  const cropperCanvas = document.getElementById('cropper-canvas');
  const cropperZoom = document.getElementById('cropper-zoom');
  const cropperApplyBtn = document.getElementById('cropper-apply');
  const cropperReplaceBtn = document.getElementById('cropper-replace');
  const photoReady = document.getElementById('photo-ready');
  const photoReadyThumb = document.getElementById('photo-ready-thumb');
  const photoReadyStats = document.getElementById('photo-ready-stats');
  const photoRecropBtn = document.getElementById('photo-recrop');
  const photoChangeBtn = document.getElementById('photo-change');
  const shirtInputs = Array.from(form.querySelectorAll('input[name="shirtSize"]'));

  // Step 3 inputs (Account Setup)
  const step3SummaryName = document.getElementById('step3-summary-name');
  const step3SummaryMeta = document.getElementById('step3-summary-meta');
  const step3EditBtn = document.getElementById('step3-edit-details');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-confirm-password');
  const confirmValidBadge = document.getElementById('confirm-valid-badge');
  const pwStrength = document.getElementById('pw-strength');
  const pwStrengthText = document.getElementById('pw-strength-text');
  const consentInput = document.getElementById('reg-consent');

  let currentStep = 1;
  let maxCompletedStep = 0;
  let pulseTimer = null;

  /* -----------------------------------------------------------------------
     HYDRATE CONFIGURABLE STARTER TOKENS & 16 MINDANAO SUCS
     ----------------------------------------------------------------------- */
  document.querySelectorAll('[data-starter-tokens-count]').forEach((el) => {
    el.textContent = String(starterTokens);
  });
  document.querySelectorAll('[data-starter-tokens-short]').forEach((el) => {
    el.textContent = `+${starterTokens} Tokens`;
  });

  if (sucSelect) {
    participatingSucs.forEach((suc, idx) => {
      const opt = document.createElement('option');
      opt.value = suc.name;
      opt.textContent = `${String(idx + 1).padStart(2, '0')}. ${suc.name} (${suc.code}) — ${suc.region}`;
      sucSelect.appendChild(opt);
    });
  }

  /* -----------------------------------------------------------------------
     1. DETERMINISTIC MINI QR SVG & LIVE EVENT ID BADGE SYNC
     ----------------------------------------------------------------------- */
  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function renderQrSvg(seedText) {
    if (!passQr) return;
    const size = 11;
    const seed = hashSeed(seedText || 'ABECON-2027-USM');
    const cells = [];

    function isFinder(r, c) {
      return (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
    }

    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        let on = false;
        if (isFinder(r, c)) {
          const lr = r >= size - 3 ? r - (size - 3) : r;
          const lc = c >= size - 3 ? c - (size - 3) : c;
          on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
        } else {
          on = (((seed >>> ((r * 7 + c * 13) % 24)) ^ (r * 3 + c * 5)) & 1) === 1;
        }
        if (on) cells.push(`<rect x="${c}" y="${r}" width="1" height="1" rx="0.16" />`);
      }
    }

    passQr.innerHTML = `<svg viewBox="0 0 ${size} ${size}" fill="#0A2E16" aria-hidden="true">${cells.join('')}</svg>`;
  }

  function getSelectedShirt() {
    const checked = shirtInputs.find((i) => i.checked);
    return checked ? checked.value : 'M';
  }

  function computeDelegateId(fullName, studentId) {
    const base = `${fullName}|${studentId}`.trim();
    if (!base || base === '|') return '#ABE-2027-0418';
    const num = (hashSeed(base) % 8999) + 1000;
    return `#ABE-2027-${num}`;
  }

  function highlightPassUpdate() {
    if (!passCard) return;
    passCard.classList.add('is-updated');
    window.clearTimeout(pulseTimer);
    pulseTimer = window.setTimeout(() => passCard.classList.remove('is-updated'), 420);
  }

  function syncLivePass(shouldHighlight) {
    const first = firstNameInput ? firstNameInput.value.trim() : '';
    const last = lastNameInput ? lastNameInput.value.trim() : '';
    const fullName = `${first} ${last}`.trim();
    const nick = nicknameInput ? nicknameInput.value.trim() : '';
    const suc = (sucSelect && sucSelect.value) || 'University of Southern Mindanao';
    const year = (yearLevelSelect && yearLevelSelect.value) || '3rd Year';
    const studId = studentIdInput ? studentIdInput.value.trim() : '';
    const code = computeDelegateId(fullName, studId);

    if (passNickname) {
      passNickname.textContent = (nick || first || 'NICKNAME').toUpperCase();
      passNickname.classList.toggle('is-placeholder', !nick && !first);
    }
    if (passFullname) {
      passFullname.textContent = fullName || 'Your Full Name';
    }
    if (passSub) {
      passSub.textContent = `${suc} · BSABE ${year}`;
    }
    if (passStudentNo) {
      passStudentNo.textContent = studId ? `Student ID ${studId}` : 'BSABE Student Delegate';
    }
    if (passId) {
      passId.textContent = code;
    }

    if (step3SummaryName) {
      const nickTag = nick ? ` ("${nick.toUpperCase()}")` : '';
      const idTag = studId ? ` · ID ${studId}` : '';
      step3SummaryName.textContent = `${fullName || 'Delegate Name'}${nickTag}${idTag}`;
    }
    if (step3SummaryMeta) {
      const em = emailInput ? emailInput.value.trim() : '';
      step3SummaryMeta.textContent = em
        ? `${suc} · BSABE ${year} · ${em}`
        : `${suc} · BSABE ${year}`;
    }

    renderQrSvg(`${code}|${nick || fullName}|${suc}|${studId}`);
    if (shouldHighlight) highlightPassUpdate();
  }

  /* -----------------------------------------------------------------------
     2. CLIENT-SIDE EVENT ID PHOTO CROPPER & COMPRESSOR (UNIFORM 400x400 JPEG)
     ----------------------------------------------------------------------- */
  const cropState = {
    img: null,
    baseScale: 1,
    zoom: 1.15,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    startOffX: 0,
    startOffY: 0,
  };

  function clampCropOffsets() {
    if (!cropState.img || !cropperCanvas) return;
    const cw = cropperCanvas.width;
    const ch = cropperCanvas.height;
    const drawW = cropState.img.naturalWidth * cropState.baseScale * cropState.zoom;
    const drawH = cropState.img.naturalHeight * cropState.baseScale * cropState.zoom;
    const maxX = Math.max(0, (drawW - cw) / 2);
    const maxY = Math.max(0, (drawH - ch) / 2);
    cropState.offsetX = Math.max(-maxX, Math.min(maxX, cropState.offsetX));
    cropState.offsetY = Math.max(-maxY, Math.min(maxY, cropState.offsetY));
  }

  function drawCropPreview() {
    if (!cropState.img || !cropperCanvas) return;
    const ctx = cropperCanvas.getContext('2d');
    if (!ctx) return;
    clampCropOffsets();
    const cw = cropperCanvas.width;
    const ch = cropperCanvas.height;
    const scale = cropState.baseScale * cropState.zoom;
    const drawW = cropState.img.naturalWidth * scale;
    const drawH = cropState.img.naturalHeight * scale;
    const x = (cw - drawW) / 2 + cropState.offsetX;
    const y = (ch - drawH) / 2 + cropState.offsetY;

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#0E1F14';
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cropState.img, x, y, drawW, drawH);
  }

  function exportCompressedIdPhoto() {
    if (!cropState.img || !cropperCanvas) return null;
    const outSize = 400; // Uniform 400x400px ID badge portrait
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return null;

    clampCropOffsets();
    const ratio = outSize / cropperCanvas.width;
    const scale = cropState.baseScale * cropState.zoom * ratio;
    const drawW = cropState.img.naturalWidth * scale;
    const drawH = cropState.img.naturalHeight * scale;
    const x = (outSize - drawW) / 2 + cropState.offsetX * ratio;
    const y = (outSize - drawH) / 2 + cropState.offsetY * ratio;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outSize, outSize);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cropState.img, x, y, drawW, drawH);

    const dataUrl = outCanvas.toDataURL('image/jpeg', 0.82);
    const approxBytes = Math.round((dataUrl.length - 'data:image/jpeg;base64,'.length) * 0.75);
    const kb = Math.max(1, Math.round(approxBytes / 1024));
    return { dataUrl, kb, outSize };
  }

  function showPhotoState(mode) {
    if (photoDropzone) photoDropzone.hidden = mode !== 'empty';
    if (photoCropper) photoCropper.hidden = mode !== 'crop';
    if (photoReady) photoReady.hidden = mode !== 'ready';
  }

  function loadPhotoFile(file) {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setFieldError(null, 'err-photo', 'Please upload a JPG, PNG, or WebP portrait image.');
      if (photoDropzone) photoDropzone.classList.add('is-invalid');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        cropState.img = img;
        const cw = cropperCanvas ? cropperCanvas.width : 240;
        cropState.baseScale = Math.max(cw / img.naturalWidth, cw / img.naturalHeight);
        cropState.zoom = 1.15;
        cropState.offsetX = 0;
        cropState.offsetY = 0;
        if (cropperZoom) cropperZoom.value = '1.15';

        setFieldError(null, 'err-photo', '');
        if (photoDropzone) photoDropzone.classList.remove('is-invalid');
        showPhotoState('crop');
        drawCropPreview();
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  if (photoDropzone && photoInput) {
    photoDropzone.addEventListener('click', () => photoInput.click());
    photoDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        photoInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        photoDropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      photoDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        photoDropzone.classList.remove('is-dragover');
      });
    });

    photoDropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) loadPhotoFile(file);
    });

    photoInput.addEventListener('change', () => {
      const file = photoInput.files && photoInput.files[0];
      if (file) loadPhotoFile(file);
    });
  }

  if (cropperCanvas) {
    cropperCanvas.addEventListener('pointerdown', (e) => {
      if (!cropState.img) return;
      cropState.dragging = true;
      cropState.startX = e.clientX;
      cropState.startY = e.clientY;
      cropState.startOffX = cropState.offsetX;
      cropState.startOffY = cropState.offsetY;
      cropperCanvas.setPointerCapture(e.pointerId);
    });

    cropperCanvas.addEventListener('pointermove', (e) => {
      if (!cropState.dragging) return;
      const rect = cropperCanvas.getBoundingClientRect();
      const scaleFactor = cropperCanvas.width / Math.max(rect.width, 1);
      cropState.offsetX = cropState.startOffX + (e.clientX - cropState.startX) * scaleFactor;
      cropState.offsetY = cropState.startOffY + (e.clientY - cropState.startY) * scaleFactor;
      drawCropPreview();
    });

    const stopDrag = () => { cropState.dragging = false; };
    cropperCanvas.addEventListener('pointerup', stopDrag);
    cropperCanvas.addEventListener('pointercancel', stopDrag);
  }

  if (cropperZoom) {
    cropperZoom.addEventListener('input', () => {
      cropState.zoom = parseFloat(cropperZoom.value) || 1;
      drawCropPreview();
    });
  }

  if (cropperApplyBtn) {
    cropperApplyBtn.addEventListener('click', () => {
      const result = exportCompressedIdPhoto();
      if (!result) return;
      if (photoDataInput) photoDataInput.value = result.dataUrl;
      if (photoReadyThumb) photoReadyThumb.src = result.dataUrl;
      if (photoReadyStats) {
        photoReadyStats.textContent = `${result.outSize}×${result.outSize}px JPEG · ${result.kb} KB compressed`;
      }
      if (passAvatarImg && passAvatar) {
        passAvatarImg.src = result.dataUrl;
        passAvatarImg.alt = `${(nicknameInput && nicknameInput.value.trim()) || 'Delegate'} cropped ID photo`;
        passAvatarImg.hidden = false;
        passAvatar.classList.add('has-photo');
      }
      setFieldError(null, 'err-photo', '');
      showPhotoState('ready');
      highlightPassUpdate();
    });
  }

  if (cropperReplaceBtn && photoInput) {
    cropperReplaceBtn.addEventListener('click', () => {
      photoInput.value = '';
      photoInput.click();
    });
  }

  if (photoRecropBtn) {
    photoRecropBtn.addEventListener('click', () => {
      if (cropState.img) {
        showPhotoState('crop');
        drawCropPreview();
      }
    });
  }

  if (photoChangeBtn && photoInput) {
    photoChangeBtn.addEventListener('click', () => {
      photoInput.value = '';
      photoInput.click();
    });
  }

  /* -----------------------------------------------------------------------
     3. VALIDATION & PROGRESSIVE 3-STEP NAVIGATION
     ----------------------------------------------------------------------- */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }

  function isValidPhone(val) {
    const digits = val.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 13;
  }

  function setFieldError(inputEl, errId, msg) {
    const errEl = document.getElementById(errId);
    if (inputEl) {
      if (msg) {
        inputEl.setAttribute('aria-invalid', 'true');
        inputEl.setAttribute('aria-describedby', errId);
      } else {
        inputEl.removeAttribute('aria-invalid');
        inputEl.removeAttribute('aria-describedby');
      }
    }
    if (errEl) {
      errEl.textContent = msg || '';
      errEl.hidden = !msg;
    }
  }

  function hideErrorSummary() {
    if (errorSummary) errorSummary.hidden = true;
    if (errorList) errorList.innerHTML = '';
  }

  function showErrorSummary(errors) {
    if (!errorSummary || !errorList) return;
    errorList.innerHTML = errors.map((e) => `<li>${e.message}</li>`).join('');
    errorSummary.hidden = false;
    if (errors[0] && errors[0].el && typeof errors[0].el.focus === 'function') {
      errors[0].el.focus();
    } else {
      errorSummary.focus();
    }
  }

  function evaluatePasswordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

    const labels = [
      'Use 8+ characters with a letter and number',
      'Weak — add numbers or mix uppercase/lowercase',
      'Fair — add a symbol or extra characters',
      'Good — strong convention portal password',
      'Strong — ready for delegate account',
    ];

    if (pwStrength) pwStrength.dataset.level = pw ? String(Math.max(1, score)) : '0';
    if (pwStrengthText) pwStrengthText.textContent = pw ? labels[Math.max(1, score)] : labels[0];
  }

  function syncConfirmBadge() {
    if (!confirmValidBadge || !passwordInput || !confirmInput) return;
    const match = passwordInput.value.length >= 8 && confirmInput.value === passwordInput.value;
    confirmValidBadge.classList.toggle('is-visible', match);
  }

  function validateStep(step) {
    const errors = [];

    if (step === 1) {
      const fn = firstNameInput.value.trim();
      const ln = lastNameInput.value.trim();
      const suc = sucSelect.value;
      const studId = studentIdInput.value.trim();
      const em = emailInput.value.trim();
      const mb = mobileInput.value.trim();

      if (!fn) {
        setFieldError(firstNameInput, 'err-first-name', 'Enter your first name.');
        errors.push({ el: firstNameInput, message: 'First name is required.' });
      } else {
        setFieldError(firstNameInput, 'err-first-name', '');
      }

      if (!ln) {
        setFieldError(lastNameInput, 'err-last-name', 'Enter your last name.');
        errors.push({ el: lastNameInput, message: 'Last name is required.' });
      } else {
        setFieldError(lastNameInput, 'err-last-name', '');
      }

      if (!suc) {
        setFieldError(sucSelect, 'err-suc', 'Select your participating Mindanao SUC.');
        errors.push({ el: sucSelect, message: 'Please select one of the 16 Mindanao SUCs.' });
      } else {
        setFieldError(sucSelect, 'err-suc', '');
      }

      if (studId.length < 4) {
        setFieldError(studentIdInput, 'err-student-id', 'Enter your official Student ID number.');
        errors.push({ el: studentIdInput, message: 'Student ID number is required for ABE verification.' });
      } else {
        setFieldError(studentIdInput, 'err-student-id', '');
      }

      if (!isValidEmail(em)) {
        setFieldError(emailInput, 'err-email', 'Enter a valid email address for Primer delivery.');
        errors.push({ el: emailInput, message: 'A valid student email address is required.' });
      } else {
        setFieldError(emailInput, 'err-email', '');
      }

      if (!isValidPhone(mb)) {
        setFieldError(mobileInput, 'err-mobile', 'Enter a valid 10–13 digit mobile number.');
        errors.push({ el: mobileInput, message: 'A valid mobile number is required.' });
      } else {
        setFieldError(mobileInput, 'err-mobile', '');
      }
    } else if (step === 2) {
      const nick = nicknameInput.value.trim();
      const hasCroppedPhoto = Boolean(photoDataInput && photoDataInput.value);

      if (!nick) {
        setFieldError(nicknameInput, 'err-nickname', 'Enter the nickname to print on your event ID.');
        errors.push({ el: nicknameInput, message: 'Printed Event ID nickname is required.' });
      } else {
        setFieldError(nicknameInput, 'err-nickname', '');
      }

      if (!hasCroppedPhoto) {
        const msg = cropState.img
          ? 'Click "Apply Cropped ID" to save your framed portrait.'
          : 'Upload and crop a portrait photo for your uniform Event ID badge.';
        setFieldError(null, 'err-photo', msg);
        if (photoDropzone && !photoDropzone.hidden) photoDropzone.classList.add('is-invalid');
        errors.push({ el: cropState.img ? cropperApplyBtn : photoDropzone, message: msg });
      } else {
        setFieldError(null, 'err-photo', '');
      }
    } else if (step === 3) {
      const pw = passwordInput.value;
      const cpw = confirmInput.value;

      if (pw.length < 8) {
        setFieldError(passwordInput, 'err-password', 'Password must be at least 8 characters long.');
        errors.push({ el: passwordInput, message: 'Password must be at least 8 characters.' });
      } else {
        setFieldError(passwordInput, 'err-password', '');
      }

      if (!cpw || cpw !== pw) {
        setFieldError(confirmInput, 'err-confirm-password', 'Passwords do not match.');
        errors.push({ el: confirmInput, message: 'Password confirmation must match.' });
      } else {
        setFieldError(confirmInput, 'err-confirm-password', '');
      }

      if (!consentInput.checked) {
        setFieldError(consentInput, 'err-consent', 'Please verify your BSABE student eligibility and consent.');
        errors.push({ el: consentInput, message: 'Student verification & data consent is required.' });
      } else {
        setFieldError(consentInput, 'err-consent', '');
      }
    }

    if (errors.length) {
      showErrorSummary(errors);
      return false;
    }

    hideErrorSummary();
    return true;
  }

  function goToStep(targetStep) {
    const dir = targetStep >= currentStep ? 'next' : 'prev';
    currentStep = targetStep;

    stepPanels.forEach((panel) => {
      const stepNum = Number(panel.dataset.stepPanel);
      const isTarget = stepNum === targetStep;
      panel.hidden = !isTarget;
      panel.classList.remove('is-active', 'is-entering-next', 'is-entering-prev');
      if (isTarget) {
        panel.classList.add('is-active', dir === 'next' ? 'is-entering-next' : 'is-entering-prev');
      }
    });

    stepItems.forEach((item) => {
      const idx = Number(item.dataset.stepIndicator);
      const btn = item.querySelector('[data-step-jump]');
      item.classList.toggle('is-active', idx === targetStep);
      item.classList.toggle('is-done', idx < targetStep || (idx <= maxCompletedStep && idx !== targetStep));
      if (btn) {
        btn.disabled = idx > Math.max(targetStep, maxCompletedStep + 1);
        if (idx === targetStep) btn.setAttribute('aria-current', 'step');
        else btn.removeAttribute('aria-current');
      }
    });

    if (stepperFill) {
      stepperFill.style.width = `${((targetStep - 1) / 2) * 100}%`;
    }

    hideErrorSummary();

    if (targetStep === 3) syncLivePass(false);

    const activePanel = stepPanels.find((p) => Number(p.dataset.stepPanel) === targetStep);
    const firstInput = activePanel && activePanel.querySelector('input:not([type="file"]):not([type="hidden"]):not([type="radio"]), select');
    if (firstInput && window.innerWidth >= 768) {
      firstInput.focus({ preventScroll: true });
    }
  }

  // Step Buttons
  form.querySelectorAll('[data-next-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextStep = Number(btn.dataset.nextStep);
      if (validateStep(currentStep)) {
        maxCompletedStep = Math.max(maxCompletedStep, currentStep);
        goToStep(nextStep);
      }
    });
  });

  form.querySelectorAll('[data-prev-step]').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(Number(btn.dataset.prevStep)));
  });

  stepJumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.stepJump);
      if (target === currentStep) return;
      if (target < currentStep || validateStep(currentStep)) goToStep(target);
    });
  });

  // Live Listeners
  [firstNameInput, lastNameInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      setFieldError(input, input === firstNameInput ? 'err-first-name' : 'err-last-name', '');
      syncLivePass(false);
    });
  });

  if (sucSelect) {
    sucSelect.addEventListener('change', () => {
      setFieldError(sucSelect, 'err-suc', '');
      syncLivePass(true);
    });
  }

  if (studentIdInput) {
    studentIdInput.addEventListener('input', () => {
      if (studentIdInput.value.trim().length >= 4) setFieldError(studentIdInput, 'err-student-id', '');
      syncLivePass(false);
    });
  }

  if (yearLevelSelect) {
    yearLevelSelect.addEventListener('change', () => syncLivePass(true));
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => {
      const ok = isValidEmail(emailInput.value);
      if (emailValidBadge) emailValidBadge.classList.toggle('is-visible', ok);
      if (ok) setFieldError(emailInput, 'err-email', '');
      syncLivePass(false);
    });
  }

  if (mobileInput) {
    mobileInput.addEventListener('input', () => {
      if (isValidPhone(mobileInput.value)) setFieldError(mobileInput, 'err-mobile', '');
    });
  }

  if (nicknameInput) {
    nicknameInput.addEventListener('input', () => {
      const len = nicknameInput.value.length;
      if (nicknameCounter) nicknameCounter.textContent = `${len} / 18`;
      if (nicknameInput.value.trim()) setFieldError(nicknameInput, 'err-nickname', '');
      syncLivePass(false);
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener('input', () => {
      evaluatePasswordStrength(passwordInput.value);
      syncConfirmBadge();
      if (passwordInput.value.length >= 8) setFieldError(passwordInput, 'err-password', '');
    });
  }

  if (confirmInput) {
    confirmInput.addEventListener('input', () => {
      syncConfirmBadge();
      if (confirmInput.value === passwordInput.value) setFieldError(confirmInput, 'err-confirm-password', '');
    });
  }

  if (consentInput) {
    consentInput.addEventListener('change', () => {
      if (consentInput.checked) setFieldError(consentInput, 'err-consent', '');
    });
  }

  form.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePassword);
      if (!target) return;
      const showing = target.type === 'text';
      target.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', String(!showing));
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  // Final Submit (and Enter key progression on Steps 1 & 2)
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Pressing Enter on Step 1 or Step 2 should validate & advance the active step,
    // never jump ahead to Step 3 password validation.
    if (currentStep < 3) {
      if (validateStep(currentStep)) {
        maxCompletedStep = Math.max(maxCompletedStep, currentStep);
        goToStep(currentStep + 1);
      }
      return;
    }

    if (!validateStep(3)) return;

    const email = emailInput.value.trim();
    if (reviewEmail) reviewEmail.textContent = email;

    form.hidden = true;
    if (cardHead) cardHead.hidden = true;
    if (stepperEl) stepperEl.hidden = true;
    hideErrorSummary();

    if (passCard) {
      passCard.classList.add('is-submitted');
      if (passStatusLabel) passStatusLabel.textContent = 'Pending Admin Review · 2027';
    }

    if (reviewPanel) {
      reviewPanel.hidden = false;
      reviewPanel.classList.add('is-visible');
      reviewPanel.focus({ preventScroll: true });
    }
  });

  // Step 3 Quick Review "Edit" -> Return to Step 1
  if (step3EditBtn) {
    step3EditBtn.addEventListener('click', () => goToStep(1));
  }

  // "Wrong email? Change it" -> Return in-place to Step 1 preserving all inputs & cropped photo
  if (changeEmailBtn) {
    changeEmailBtn.addEventListener('click', () => {
      if (reviewPanel) {
        reviewPanel.hidden = true;
        reviewPanel.classList.remove('is-visible');
      }
      if (cardHead) cardHead.hidden = false;
      if (stepperEl) stepperEl.hidden = false;
      form.hidden = false;

      if (passCard) {
        passCard.classList.remove('is-submitted');
        if (passStatusLabel) passStatusLabel.textContent = 'Official Event ID · 2027';
      }

      goToStep(1);
      if (emailInput) {
        emailInput.focus({ preventScroll: true });
        emailInput.select();
      }
    });
  }

  // Initial Hydration
  syncLivePass(false);
})();
