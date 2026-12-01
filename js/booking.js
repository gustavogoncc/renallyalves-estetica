const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  const dateInput = document.querySelector("#preferred-date");
  const timeInput = document.querySelector("#preferred-time");
  const calendarDays = document.querySelector("#calendar-days");
  const monthTitle = document.querySelector("#calendar-month");
  const previousMonth = document.querySelector("#calendar-prev");
  const nextMonth = document.querySelector("#calendar-next");
  const errorMessage = document.querySelector("#booking-error");
  const summarySelection = document.querySelector("#summary-selection");
  const summaryDate = document.querySelector("#summary-date");
  const summaryDateLabel = document.querySelector("#summary-date-label");
  const summaryTime = document.querySelector("#summary-time");
  const summaryTimeRow = document.querySelector("#summary-time-row");
  const summaryTotal = document.querySelector("#summary-total");
  const calendarNotice = document.querySelector(".calendar-notice__text");
  const calendarStatus = document.querySelector("#calendar-status");
  const calendarSlots = document.querySelector("#calendar-slots");
  const calendarSlotsList = document.querySelector("#calendar-slots-list");
  const periodSelect = document.querySelector("#period-select");
  const proceduresPanel = document.querySelector("#procedures-panel");
  const combosPanel = document.querySelector("#combos-panel");
  const availabilityEndpoint = window.RENALLY_CONFIG?.calendarAvailabilityEndpoint?.trim() || "";
  const hasLiveAvailability = Boolean(availabilityEndpoint);
  const whatsappNumber = "558398000248";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + 60);
  let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let availableSlotsByDate = new Map();
  let availabilityRequestId = 0;
  let availabilityLoading = false;

  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeZone: "America/Fortaleza" });
  const monthLabel = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "America/Fortaleza" });

  const localDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const monthIndex = (date) => date.getFullYear() * 12 + date.getMonth();
  const getSelectedInputs = () => {
    const mode = bookingForm.querySelector('input[name="selection-mode"]:checked')?.value;
    if (mode === "procedures") return [...bookingForm.querySelectorAll('input[name="procedure"]:checked')];
    if (mode === "combo") return [...bookingForm.querySelectorAll('input[name="combo"]:checked')];
    return [];
  };
  const selectedDuration = () => getSelectedInputs().reduce((total, input) => total + Number(input.dataset.duration || 0), 0);

  const refreshSummary = () => {
    const selected = getSelectedInputs().map((input) => ({
      name: input.dataset.name,
      detail: input.dataset.includes,
      price: Number(input.dataset.price),
    }));
    if (selected.length) {
      summarySelection.innerHTML = `<ul>${selected.map((item) => `<li><span>${item.name}${item.detail ? `<small>${item.detail}</small>` : ""}</span><span>${money.format(item.price)}</span></li>`).join("")}</ul>`;
    } else {
      summarySelection.innerHTML = "<p>Nenhum cuidado selecionado ainda.</p>";
    }
    summaryTotal.textContent = money.format(selected.reduce((total, item) => total + item.price, 0));

    if (dateInput.value) {
      const [year, month, day] = dateInput.value.split("-").map(Number);
      summaryDate.textContent = dateLabel.format(new Date(year, month - 1, day, 12));
    } else {
      summaryDate.textContent = "A escolher";
    }
    summaryDateLabel.textContent = hasLiveAvailability ? "Dia escolhido" : "Data de preferência";
    summaryTimeRow.hidden = !hasLiveAvailability;
    summaryTime.textContent = timeInput.value || "A escolher";
  };

  const renderSlotChoices = (dateKey) => {
    calendarSlotsList.replaceChildren();
    calendarSlots.hidden = !hasLiveAvailability || !dateKey;
    if (!dateKey) return;
    const slots = availableSlotsByDate.get(dateKey) || [];
    if (!slots.length) {
      calendarSlotsList.innerHTML = '<p class="calendar-slots__empty">Nenhum horário livre encontrado para este dia. Escolha outra data.</p>';
      return;
    }
    slots.forEach((slot) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-slot";
      button.textContent = slot.time;
      button.setAttribute("aria-pressed", String(timeInput.value === slot.time));
      if (timeInput.value === slot.time) button.classList.add("is-selected");
      button.addEventListener("click", () => {
        timeInput.value = slot.time;
        calendarSlotsList.querySelectorAll(".calendar-slot").forEach((other) => {
          const isSelected = other === button;
          other.classList.toggle("is-selected", isSelected);
          other.setAttribute("aria-pressed", String(isSelected));
        });
        summaryTime.textContent = slot.time;
        errorMessage.textContent = "";
        window.renallyTrack?.("booking_time_selected", { period: slot.time });
      });
      calendarSlotsList.append(button);
    });
  };

  const renderCalendar = () => {
    monthTitle.textContent = monthLabel.format(displayedMonth);
    const currentMonthIndex = monthIndex(displayedMonth);
    previousMonth.disabled = currentMonthIndex <= monthIndex(today);
    nextMonth.disabled = currentMonthIndex >= monthIndex(lastDay);
    calendarDays.replaceChildren();

    const firstDay = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1);
    const daysInMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 0).getDate();
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    for (let blank = 0; blank < mondayOffset; blank += 1) {
      const spacer = document.createElement("span");
      spacer.setAttribute("aria-hidden", "true");
      calendarDays.append(spacer);
    }

    for (let number = 1; number <= daysInMonth; number += 1) {
      const day = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), number);
      const key = localDateKey(day);
      const slots = availableSlotsByDate.get(key) || [];
      const button = document.createElement("button");
      button.className = "calendar__day";
      button.type = "button";
      button.textContent = String(number);
      button.dataset.date = key;
      button.setAttribute("aria-label", dateLabel.format(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12)));
      button.disabled = day < today || day > lastDay || (hasLiveAvailability && (availabilityLoading || slots.length === 0));
      if (key === localDateKey(today)) button.classList.add("is-today");
      if (hasLiveAvailability && slots.length) button.classList.add("has-availability");
      if (dateInput.value === key) {
        button.classList.add("is-selected");
        button.setAttribute("aria-pressed", "true");
      }
      button.addEventListener("click", () => chooseDate(button));
      calendarDays.append(button);
    }
  };

  const queryAvailability = (requestUrl) => new Promise((resolve, reject) => {
    const callbackName = `renallyAvailability${Date.now()}${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement("script");
    let timeout;
    const finish = (error, result) => {
      window.clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
      if (error) reject(error);
      else resolve(result);
    };
    timeout = window.setTimeout(() => finish(new Error("Tempo esgotado consultando a agenda.")), 10000);
    window[callbackName] = (result) => finish(null, result);
    script.onerror = () => finish(new Error("Não foi possível consultar a agenda."));
    const url = new URL(requestUrl);
    url.searchParams.set("callback", callbackName);
    script.src = url.toString();
    document.head.append(script);
  });

  const loadAvailability = async () => {
    if (!hasLiveAvailability) return;
    const requestId = ++availabilityRequestId;
    const duration = selectedDuration();
    availableSlotsByDate.clear();
    dateInput.value = "";
    timeInput.value = "";
    availabilityLoading = false;
    renderCalendar();
    renderSlotChoices("");
    refreshSummary();
    if (!duration) {
      calendarStatus.textContent = "Escolha os procedimentos para consultar a disponibilidade.";
      return;
    }

    const rangeStart = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1);
    const monthLastDay = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 0);
    const rangeEnd = monthLastDay < lastDay ? monthLastDay : lastDay;
    const url = new URL(availabilityEndpoint);
    url.searchParams.set("from", localDateKey(rangeStart < today ? today : rangeStart));
    url.searchParams.set("to", localDateKey(rangeEnd));
    url.searchParams.set("duration", String(duration));
    availabilityLoading = true;
    calendarStatus.textContent = "Consultando horários no Google Calendar…";
    renderCalendar();
    try {
      const result = await queryAvailability(url.toString());
      if (requestId !== availabilityRequestId) return;
      if (result?.error) throw new Error("Agenda indisponível.");
      const slots = Array.isArray(result?.slots) ? result.slots : [];
      slots.forEach((slot) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(slot.date || "") || !/^\d{2}:\d{2}$/.test(slot.time || "")) return;
        if (!availableSlotsByDate.has(slot.date)) availableSlotsByDate.set(slot.date, []);
        availableSlotsByDate.get(slot.date).push(slot);
      });
      availableSlotsByDate.forEach((items) => items.sort((a, b) => a.time.localeCompare(b.time)));
      availabilityLoading = false;
      calendarStatus.textContent = slots.length ? "Horários consultados agora. A Renally ainda confirmará o pedido pelo WhatsApp." : "Não encontramos horários livres neste mês para o tempo estimado. Tente outro mês ou fale com a Renally pelo WhatsApp.";
      renderCalendar();
      renderSlotChoices(dateInput.value);
    } catch {
      if (requestId !== availabilityRequestId) return;
      availabilityLoading = false;
      calendarStatus.textContent = "Não foi possível consultar a agenda agora. Tente novamente mais tarde ou fale com a Renally pelo WhatsApp.";
      renderCalendar();
    }
  };

  const chooseDate = (button) => {
    dateInput.value = button.dataset.date;
    timeInput.value = "";
    calendarDays.querySelectorAll(".calendar__day").forEach((dayButton) => {
      const isSelected = dayButton === button;
      dayButton.classList.toggle("is-selected", isSelected);
      if (isSelected) dayButton.setAttribute("aria-pressed", "true");
      else dayButton.removeAttribute("aria-pressed");
    });
    dateInput.removeAttribute("aria-invalid");
    errorMessage.textContent = "";
    refreshSummary();
    if (hasLiveAvailability) renderSlotChoices(button.dataset.date);
    const selectedDate = new Date(`${button.dataset.date}T12:00:00`);
    window.renallyTrack?.("booking_preference_selected", {
      day_of_week: new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "America/Fortaleza" }).format(selectedDate).toLowerCase(),
    });
  };

  const setMode = (mode) => {
    proceduresPanel.hidden = mode !== "procedures";
    combosPanel.hidden = mode !== "combo";
    if (mode === "procedures") bookingForm.querySelectorAll('input[name="combo"]').forEach((input) => { input.checked = false; });
    if (mode === "combo") bookingForm.querySelectorAll('input[name="procedure"]').forEach((input) => { input.checked = false; });
    errorMessage.textContent = "";
    refreshSummary();
    if (hasLiveAvailability) loadAvailability();
  };

  bookingForm.querySelectorAll('input[name="selection-mode"]').forEach((input) => {
    input.addEventListener("change", () => setMode(input.value));
  });
  bookingForm.querySelectorAll('input[name="procedure"], input[name="combo"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (hasLiveAvailability) {
        dateInput.value = "";
        timeInput.value = "";
      }
      refreshSummary();
      if (hasLiveAvailability) loadAvailability();
      if (!input.checked) return;
      window.renallyTrack?.(input.name === "combo" ? "combo_selected" : "procedure_selected", {
        item_id: input.value,
        item_name: input.dataset.name,
        item_category: input.name === "combo" ? "Combo" : "Procedimento",
        price: Number(input.dataset.price),
        currency: "BRL",
      });
    });
  });
  bookingForm.querySelectorAll('input[name="period"]').forEach((input) => {
    input.addEventListener("change", () => window.renallyTrack?.("booking_period_selected", { period: input.value.toLowerCase() }));
  });
  let formStartTracked = false;
  bookingForm.addEventListener("focusin", () => {
    if (formStartTracked) return;
    formStartTracked = true;
    window.renallyTrack?.("booking_form_started");
  });

  previousMonth.addEventListener("click", () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
    renderCalendar();
    loadAvailability();
  });
  nextMonth.addEventListener("click", () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
    renderCalendar();
    loadAvailability();
  });

  const comboParam = new URLSearchParams(window.location.search).get("combo");
  const preselectedCombo = comboParam && bookingForm.querySelector(`input[name="combo"][value="${CSS.escape(comboParam)}"]`);
  if (preselectedCombo) {
    preselectedCombo.checked = true;
    bookingForm.querySelector('input[name="selection-mode"][value="combo"]').checked = true;
    setMode("combo");
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    errorMessage.textContent = "";
    const mode = bookingForm.querySelector('input[name="selection-mode"]:checked')?.value;
    const selectedInputs = getSelectedInputs();
    if (!selectedInputs.length) {
      errorMessage.textContent = "Selecione ao menos um procedimento ou um combo para continuar.";
      (mode === "combo" ? combosPanel : proceduresPanel).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!dateInput.value) {
      errorMessage.textContent = hasLiveAvailability ? "Escolha um dos dias com horário livre para continuar." : "Escolha uma data de preferência para enviar seu pedido.";
      dateInput.setAttribute("aria-invalid", "true");
      document.querySelector(".calendar").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (hasLiveAvailability && !timeInput.value) {
      errorMessage.textContent = "Escolha um dos horários livres para continuar.";
      calendarSlots.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const name = bookingForm.elements["client-name"].value.trim();
    const phone = bookingForm.elements["client-phone"].value.trim();
    const [year, month, day] = dateInput.value.split("-").map(Number);
    const selectedDate = dateLabel.format(new Date(year, month - 1, day, 12));
    const period = bookingForm.querySelector('input[name="period"]:checked')?.value || "Sem preferência";
    const careList = selectedInputs.map((input) => `• ${input.dataset.name}${input.dataset.includes ? ` (${input.dataset.includes})` : ""} — ${money.format(Number(input.dataset.price))}`).join("\n");
    const total = selectedInputs.reduce((sum, input) => sum + Number(input.dataset.price), 0);
    const message = [
      "Olá, Renally! Gostaria de solicitar um agendamento:",
      "",
      careList,
      `Valor informado: ${money.format(total)}`,
      `${hasLiveAvailability ? "Dia escolhido" : "Data de preferência"}: ${selectedDate}`,
      ...(hasLiveAvailability ? [`Horário indicado: ${timeInput.value}`] : [`Período: ${period}`]),
      `Nome: ${name}`,
      `Meu WhatsApp: ${phone}`,
      "",
      hasLiveAvailability ? "Sei que o dia e o horário ainda serão confirmados pela Renally." : "Sei que a data e o período são preferências e aguardam confirmação da disponibilidade.",
    ].join("\n");
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.renallyTrack?.("booking_request_whatsapp", {
      item_ids: selectedInputs.map((input) => input.value).join(","),
      item_count: selectedInputs.length,
      value: total,
      currency: "BRL",
      ...(hasLiveAvailability ? { has_live_availability: true } : { period: period.toLowerCase() }),
    });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });

  if (hasLiveAvailability) {
    periodSelect.hidden = true;
    calendarNotice.textContent = "Os dias e horários são consultados no Google Calendar da Renally. A solicitação ainda precisa ser confirmada pelo WhatsApp.";
    calendarStatus.textContent = "Escolha os procedimentos para consultar a disponibilidade.";
  }
  renderCalendar();
  refreshSummary();
}
