var groups =
  JSON.parse(localStorage.getItem("groups")) || [];

var activeLeaderFilter = null;

var groupsContainer = document.getElementById("groupsContainer");
var modal = document.getElementById("modal");
var openModalBtn = document.getElementById("openModalBtn");
var closeModalBtn = document.getElementById("closeModalBtn");
var saveGroupBtn = document.getElementById("saveGroupBtn");

var allDays = ["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];

/* MOSTRAR HORÁRIOS AO SELECIONAR DIA */
allDays.forEach(function(day) {
  var cb = document.querySelector('input[name="dayOption"][value="' + day + '"]');
  if (cb) {
    cb.onchange = function() {
      var timesDiv = document.getElementById("times-" + day);
      if (this.checked) {
        timesDiv.classList.remove("hidden");
      } else {
        timesDiv.classList.add("hidden");
      }
    };
  }
});

openModalBtn.onclick = function () {
  modal.classList.remove("hidden");
};

closeModalBtn.onclick = function () {
  modal.classList.add("hidden");
};

function saveGroups() {
  localStorage.setItem("groups", JSON.stringify(groups));
}

saveGroupBtn.onclick = function () {
  var groupName = document.getElementById("groupName").value;
  var leader = document.getElementById("leader").value;
  var location = document.getElementById("location").value;
  var participantsText = document.getElementById("participants").value;

  if (groupName === "" || leader === "" || participantsText === "") {
    alert("Preenche os campos.");
    return;
  }

  var dayCheckboxes = document.querySelectorAll("input[name='dayOption']:checked");
  if (dayCheckboxes.length === 0) {
    alert("Escolhe pelo menos um dia.");
    return;
  }

  var days = [];
  for (var i = 0; i < dayCheckboxes.length; i++) {
    var d = dayCheckboxes[i].value;
    var startH = document.getElementById("startHour-" + d).value || "--";
    var startM = document.getElementById("startMin-" + d).value || "--";
    var endH = document.getElementById("endHour-" + d).value || "--";
    var endM = document.getElementById("endMin-" + d).value || "--";
    days.push({
      day: d,
      startTime: startH + ":" + startM,
      endTime: endH + ":" + endM
    });
  }

  var participants = participantsText.split(",");
  for (var j = 0; j < participants.length; j++) {
    participants[j] = participants[j].trim();
  }

  var group = {
    id: new Date().getTime(),
    groupName: groupName,
    leader: leader,
    location: location,
    participants: participants,
    days: days,
    sessionCount: 0
  };

  groups.push(group);
  saveGroups();
  renderGroups();
  modal.classList.add("hidden");
  clearForm();
};

function clearForm() {
  document.getElementById("groupName").value = "";
  document.getElementById("leader").value = "";
  document.getElementById("location").value = "";
  document.getElementById("participants").value = "";
  allDays.forEach(function(day) {
    var cb = document.querySelector('input[name="dayOption"][value="' + day + '"]');
    if (cb) cb.checked = false;
    var timesDiv = document.getElementById("times-" + day);
    if (timesDiv) timesDiv.classList.add("hidden");
    ["startHour","startMin","endHour","endMin"].forEach(function(f) {
      var el = document.getElementById(f + "-" + day);
      if (el) el.value = "";
    });
  });
}

function renderLeaderFilter() {
  var existing = document.getElementById("leaderFilter");
  if (existing) existing.remove();

  if (groups.length === 0) return;

  var leaders = [];
  for (var i = 0; i < groups.length; i++) {
    var l = groups[i].leader;
    if (l && leaders.indexOf(l) === -1) leaders.push(l);
  }

  if (leaders.length < 1) return;

  var wrapper = document.createElement("div");
  wrapper.id = "leaderFilter";
  wrapper.style.cssText = "position:relative; display:inline-block; margin-bottom:20px;";

  var label = activeLeaderFilter || "Animadores";
  var pill = document.createElement("button");
  pill.className = "filter-pill";
  pill.innerHTML = label + ' <span class="pill-arrow">▾</span>';

  var dropdown = document.createElement("div");
  dropdown.className = "filter-dropdown hidden";

  var todosItem = document.createElement("button");
  todosItem.className = "filter-dropdown-item" + (activeLeaderFilter === null ? " active" : "");
  todosItem.textContent = "Todos";
  todosItem.onclick = function(e) {
    e.stopPropagation();
    activeLeaderFilter = null;
    dropdown.classList.add("hidden");
    renderGroups();
  };
  dropdown.appendChild(todosItem);

  leaders.forEach(function(leader) {
    var item = document.createElement("button");
    item.className = "filter-dropdown-item" + (activeLeaderFilter === leader ? " active" : "");
    item.textContent = leader;
    item.onclick = function(e) {
      e.stopPropagation();
      activeLeaderFilter = leader;
      dropdown.classList.add("hidden");
      renderGroups();
    };
    dropdown.appendChild(item);
  });

  pill.onclick = function(e) {
    e.stopPropagation();
    dropdown.classList.toggle("hidden");
  };

  // Fechar ao clicar fora — sem { once: true }
  document.addEventListener("click", function closeDropdown(e) {
    if (!wrapper.contains(e.target)) {
      dropdown.classList.add("hidden");
      document.removeEventListener("click", closeDropdown);
    }
  });

  wrapper.appendChild(pill);
  wrapper.appendChild(dropdown);

  var main = document.querySelector("main");
  main.insertBefore(wrapper, groupsContainer);
}

function renderGroups() {
  groupsContainer.innerHTML = "";

  var filtered = activeLeaderFilter
    ? groups.filter(function(g) { return g.leader === activeLeaderFilter; })
    : groups;

  // Re-render filter bar to update active state
  var existing = document.getElementById("leaderFilter");
  if (existing) existing.remove();
  renderLeaderFilter();

  if (groups.length === 0) {
    groupsContainer.innerHTML = '<div class="empty-card"><h2>Nenhum grupo criado</h2></div>';
    return;
  }

  if (filtered.length === 0) {
    groupsContainer.innerHTML = '<div class="empty-card"><h2>Nenhum grupo encontrado</h2></div>';
    return;
  }

  for (var i = 0; i < filtered.length; i++) {
    var group = filtered[i];
    var card = document.createElement("div");
    card.className = "group-card";
    card.innerHTML = `
  <h2>${group.groupName}</h2>
  <div class="card-buttons">
    <button class="edit-btn" data-id="${group.id}">Editar</button>
    <button class="delete-btn" data-id="${group.id}">Eliminar</button>
  </div>
`;

    card.onclick = function(event) {
      if (event.target.classList.contains("edit-btn") || event.target.classList.contains("delete-btn")) return;
      var id = Number(this.querySelector(".edit-btn").getAttribute("data-id"));
      openGroup(id);
    };

    card.querySelector(".delete-btn").onclick = function() {
      deleteGroup(Number(this.getAttribute("data-id")));
    };

    card.querySelector(".edit-btn").onclick = function() {
      editGroup(Number(this.getAttribute("data-id")));
    };

    groupsContainer.appendChild(card);
  }
}

function openGroup(id) {
  var group = null;
  for (var i = 0; i < groups.length; i++) {
    if (groups[i].id === id) { group = groups[i]; break; }
  }
  if (!group) return;

  var days = group.days || [];

  var daysInfoHTML = days.map(function(d) {
    return '<div class="info"><strong>' + d.day + ':</strong> ' + d.startTime + ' - ' + d.endTime + '</div>';
  }).join("");

  var dayOptions = days.map(function(d) {
    return '<option value="' + d.day + '" data-start="' + d.startTime + '" data-end="' + d.endTime + '">' + d.day + ' (' + d.startTime + ' - ' + d.endTime + ')</option>';
  }).join("");

  var participantsHTML = group.participants.map(function(p) {
    return '<label><input type="checkbox" value="' + p + '" name="presence"> ' + p + '</label>';
  }).join("");

  // Se sessionCount === 0, é a primeira vez → campo vazio para preencherem
  // Se não, incrementa automaticamente mas fica editável
  var sessionNumberHTML = group.sessionCount === 0
    ? `<input type="number" id="sessionNumber" placeholder="Nº da sessão (ex: 10)" min="1">`
    : `<input type="number" id="sessionNumber" value="${group.sessionCount + 1}" min="1">`;

  document.body.innerHTML = `
    <div class="session-page">
      <button class="back-btn" onclick="location.reload()">← Voltar</button>
      <div class="session-card">
        <h2>${group.groupName}</h2>
        <div class="info"><strong>Animador:</strong> ${group.leader}</div>
        <div class="info"><strong>Local habitual:</strong> ${group.location}</div>
        ${daysInfoHTML}
        <br>
        <h3>Dia da Sessão</h3>
        <select id="sessionDay">${dayOptions}</select>

        <h3>Nº do Plano de Sessão</h3>
        ${sessionNumberHTML}

        <h3>Tema da Sessão</h3>
        <input type="text" id="sessionTopic" placeholder="Tema desta reunião">

        <h3>Materiais Utilizados</h3>
        <input type="text" id="sessionMaterials" placeholder="Materiais utilizados (opcional)">

        <h3>Local da Sessão</h3>
        <input type="text" id="sessionLocation" value="${group.location}">

        <div class="checkbox-list">
          <h3>Participantes Presentes</h3>
          ${participantsHTML}
        </div>

        <button onclick="finishSession(${group.id})">Finalizar Sessão</button>
        <div id="planContainer"></div>
      </div>
    </div>
  `;
}

async function finishSession(groupId) {
  var group = null;
  for (var i = 0; i < groups.length; i++) {
    if (groups[i].id === groupId) { group = groups[i]; break; }
  }
  if (!group) return;

  var topic = document.getElementById("sessionTopic").value;
  var sessionMaterials = document.getElementById("sessionMaterials").value;
  var sessionLocation = document.getElementById("sessionLocation").value || group.location;
  var sessionDaySelect = document.getElementById("sessionDay");
  var sessionDay = sessionDaySelect.value;
  var selectedOption = sessionDaySelect.options[sessionDaySelect.selectedIndex];
  var sessionStart = selectedOption.getAttribute("data-start");
  var sessionEnd = selectedOption.getAttribute("data-end");

  // Ler o número de sessão introduzido/editado pelo utilizador
  var sessionNumberInput = document.getElementById("sessionNumber");
  var sessionNumber = parseInt(sessionNumberInput.value);

  if (!sessionNumber || sessionNumber < 1) {
    alert("Preenche o número do plano de sessão.");
    return;
  }

  if (topic === "") {
    alert("Preenche o tema da sessão.");
    return;
  }

  // Guardar o número usado para que a próxima sessão incremente a partir daqui
  group.sessionCount = sessionNumber;
  saveGroups();

  var selected = document.querySelectorAll("input[name='presence']:checked");
  var presentPeople = [];
  for (var j = 0; j < selected.length; j++) {
    presentPeople.push(selected[j].value);
  }

  var currentDate = new Date().toLocaleDateString("pt-PT");

  var logoResponse = await fetch("CASA.png");
  var logoBlob = await logoResponse.blob();
  var logoArrayBuffer = await logoBlob.arrayBuffer();
  var logoUint8 = new Uint8Array(logoArrayBuffer);

  var {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    AlignmentType, WidthType, BorderStyle, ShadingType, ImageRun
  } = docx;

  var border = { style: BorderStyle.SINGLE, size: 1, color: "000000" };
  var borders = { top: border, bottom: border, left: border, right: border };
  var cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };
  var shading = { fill: "D9D9D9", type: ShadingType.CLEAR };

  function boldCell(text, width, colspan) {
    return new TableCell({
      borders, width: { size: width, type: WidthType.DXA },
      margins: cellMargins, columnSpan: colspan || 1,
      children: [new Paragraph({ children: [new TextRun({ text: text, bold: true, size: 22 })] })]
    });
  }

  function normalCell(text, width, colspan) {
    return new TableCell({
      borders, width: { size: width, type: WidthType.DXA },
      margins: cellMargins, columnSpan: colspan || 1,
      children: [new Paragraph({ children: [new TextRun({ text: text, size: 22 })] })]
    });
  }

  var doc = new Document({
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: logoUint8, transformation: { width: 120, height: 80 }, type: "jpg" })]
        }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "\u201cPequenos gestos \u2026 Grandes Impactos\u201d", bold: true, size: 28 })] }),
        new Paragraph({ children: [] }),
        new Table({
          width: { size: 9906, type: WidthType.DXA }, columnWidths: [9906],
          rows: [new TableRow({ children: [new TableCell({ borders, width: { size: 9906, type: WidthType.DXA }, margins: cellMargins, shading, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Plano de Sessão", bold: true, size: 24 })] })] })] })]
        }),
        new Table({
          width: { size: 9906, type: WidthType.DXA }, columnWidths: [3302, 3302, 3302],
          rows: [
            new TableRow({ children: [boldCell("Animador:", 3302), boldCell("Data:", 3302), boldCell("Hora:", 3302)] }),
            new TableRow({ children: [normalCell(group.leader, 3302), normalCell(sessionDay + " - " + currentDate, 3302), normalCell(sessionStart + " \u2013 " + sessionEnd, 3302)] }),
            new TableRow({ children: [boldCell("Grupo:", 3302), boldCell("Nº da Reunião:", 3302), boldCell("Local:", 3302)] }),
            new TableRow({ children: [normalCell(group.groupName, 3302), normalCell(String(sessionNumber), 3302), normalCell(sessionLocation, 3302)] }),
          ]
        }),
        new Paragraph({ children: [] }),
        new Table({
          width: { size: 9906, type: WidthType.DXA }, columnWidths: [3302, 3302, 3302],
          rows: [
            new TableRow({ children: [new TableCell({ borders, width: { size: 9906, type: WidthType.DXA }, margins: cellMargins, shading, columnSpan: 3, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Mês: " + new Date().toLocaleDateString("pt-PT", { month: "long", year: "numeric" }), bold: true, size: 22 })] })] })] }),
            new TableRow({ children: [boldCell("Nome dos elementos", 3302), boldCell("Descrição das atividades", 3302), boldCell("Materiais utilizados", 3302)] }),
            new TableRow({ children: [normalCell(presentPeople.join("; "), 3302), normalCell(topic, 3302), normalCell(sessionMaterials, 3302)] }),
          ]
        }),
      ]
    }]
  });

  Packer.toBlob(doc).then(function(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "Plano_" + group.groupName + "_" + currentDate + ".docx";
    a.click();
    URL.revokeObjectURL(url);
    location.reload();
  });
}

function deleteGroup(id) {
  if (!confirm("Eliminar este grupo?")) return;
  groups = groups.filter(function(g) { return g.id !== id; });
  saveGroups();
  renderGroups();
}

function editGroup(id) {
  var group = null;
  for (var i = 0; i < groups.length; i++) {
    if (groups[i].id === id) { group = groups[i]; break; }
  }
  if (!group) return;

  var days = group.days || [];
  var daysHTML = allDays.map(function(dayName) {
    var existing = days.find(function(d) { return d.day === dayName; });
    var checked = existing ? "checked" : "";
    var hidden = existing ? "" : "hidden";
    var startParts = existing ? existing.startTime.split(":") : ["",""];
    var endParts = existing ? existing.endTime.split(":") : ["",""];
    return `
      <div class="day-row">
        <label class="day-check"><input type="checkbox" name="editDayOption" value="${dayName}" ${checked}> ${dayName}</label>
        <div class="day-times ${hidden}" id="edit-times-${dayName}">
          <div class="time-picker-small">
            <span>Início</span>
            <input class="time-input" id="edit-startHour-${dayName}" placeholder="--" maxlength="2" value="${startParts[0]}">
            <span>:</span>
            <input class="time-input" id="edit-startMin-${dayName}" placeholder="--" maxlength="2" value="${startParts[1]}">
          </div>
          <div class="time-picker-small">
            <span>Fim</span>
            <input class="time-input" id="edit-endHour-${dayName}" placeholder="--" maxlength="2" value="${endParts[0]}">
            <span>:</span>
            <input class="time-input" id="edit-endMin-${dayName}" placeholder="--" maxlength="2" value="${endParts[1]}">
          </div>
        </div>
      </div>
    `;
  }).join("");

  document.body.innerHTML = `
    <div class="session-page">
      <button class="back-btn" onclick="location.reload()">← Voltar</button>
      <div class="session-card">
        <h2>Editar Grupo</h2><br>
        <label>Nome do grupo</label>
        <input type="text" id="editGroupName" value="${group.groupName}">
        <label>Animador</label>
        <input type="text" id="editLeader" value="${group.leader}">
        <label>Local</label>
        <input type="text" id="editLocation" value="${group.location}">
        <label>Participantes</label>
        <textarea id="editParticipants">${group.participants.join(", ")}</textarea>
        <div id="editDaysContainer">
          <p class="days-label">Dias e horários da reunião</p>
          ${daysHTML}
        </div>
        <br>
        <button onclick="saveEditedGroup(${group.id})">Guardar Alterações</button>
      </div>
    </div>
  `;

  allDays.forEach(function(dayName) {
    var cb = document.querySelector('input[name="editDayOption"][value="' + dayName + '"]');
    if (cb) {
      cb.onchange = function() {
        var timesDiv = document.getElementById("edit-times-" + dayName);
        if (this.checked) timesDiv.classList.remove("hidden");
        else timesDiv.classList.add("hidden");
      };
    }
  });
}

function saveEditedGroup(id) {
  var group = null;
  for (var i = 0; i < groups.length; i++) {
    if (groups[i].id === id) { group = groups[i]; break; }
  }
  if (!group) return;

  group.groupName = document.getElementById("editGroupName").value;
  group.leader = document.getElementById("editLeader").value;
  group.location = document.getElementById("editLocation").value;

  var dayCheckboxes = document.querySelectorAll("input[name='editDayOption']:checked");
  var days = [];
  for (var i = 0; i < dayCheckboxes.length; i++) {
    var d = dayCheckboxes[i].value;
    var startH = document.getElementById("edit-startHour-" + d).value || "--";
    var startM = document.getElementById("edit-startMin-" + d).value || "--";
    var endH = document.getElementById("edit-endHour-" + d).value || "--";
    var endM = document.getElementById("edit-endMin-" + d).value || "--";
    days.push({ day: d, startTime: startH + ":" + startM, endTime: endH + ":" + endM });
  }
  group.days = days;

  var participantsText = document.getElementById("editParticipants").value;
  group.participants = participantsText.split(",").map(function(p) { return p.trim(); });

  saveGroups();
  showToast("Grupo atualizado com sucesso!");
  location.reload();
}

function showToast(message) {
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(function() { toast.classList.add("show"); }, 100);
  setTimeout(function() {
    toast.classList.remove("show");
    setTimeout(function() { toast.remove(); }, 300);
  }, 2500);
}

renderGroups();