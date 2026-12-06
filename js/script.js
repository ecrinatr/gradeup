
/* =================================
   GRADEUP - JAVASCRIPT
================================= */

// HESAPLAMA SAYFASI ELEMANLARI

const gradeForm = document.getElementById("gradeForm");
const resultBox = document.getElementById("result");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

// Kayıtlı verileri tarayıcıdan alıyoruz
let gradeHistory = [];

try {
    gradeHistory = JSON.parse(
        localStorage.getItem("gradeHistory")
    ) || [];

    if (!Array.isArray(gradeHistory)) {
        gradeHistory = [];
    }
} catch (error) {
    gradeHistory = [];
}

// NOT HESAPLAMA FONKSİYONU

function calculateGrade(midterm, final) {
    return (midterm * 0.40) + (final * 0.60);
}

// VERİLERİ KAYDETME

function saveHistory() {
    localStorage.setItem(
        "gradeHistory",
        JSON.stringify(gradeHistory)
    );
}

// HTML GÜVENLİ METİN

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// HESAPLAMA SONUCUNU GÖSTERME

function showResult(grade) {

    let statusHTML = "";

    if (grade.passingGrade !== null) {

        if (grade.average >= grade.passingGrade) {
            statusHTML = `
                <div class="result-status status-success">
                    Başarılı
                </div>
            `;
        } else {
            statusHTML = `
                <div class="result-status status-danger">
                    Başarısız
                </div>
            `;
        }

    } else {
        statusHTML = `
            <p>Geçme notu belirtilmedi.</p>
        `;
    }

    resultBox.innerHTML = `
        <h3>${escapeHTML(grade.lesson)}</h3>
        <h2>${grade.average.toFixed(2)}</h2>
        <p>Vize: ${grade.midterm} | Final: ${grade.final}</p>
        ${grade.passingGrade !== null
            ? `<p>Geçme Notu: ${grade.passingGrade}</p>`
            : ""}
        ${statusHTML}
    `;
}

// HESAPLAMA GEÇMİŞİNİ GÖSTERME

function displayHistory() {

    if (!historyList) return;

    historyList.innerHTML = "";

    if (gradeHistory.length === 0) {
        historyList.innerHTML = `
            <p class="empty-history">
                Henüz kayıtlı hesaplaman bulunmuyor.
            </p>
        `;
        return;
    }

    gradeHistory.forEach(function(grade) {

        let statusHTML = "";

        if (grade.passingGrade !== null) {

            if (grade.average >= grade.passingGrade) {
                statusHTML = `
                    <div class="result-status status-success">
                        Başarılı
                    </div>
                `;
            } else {
                statusHTML = `
                    <div class="result-status status-danger">
                        Başarısız
                    </div>
                `;
            }

        } else {
            statusHTML = `<small>Geçme durumu belirtilmedi.</small>`;
        }

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        historyItem.innerHTML = `
            <div class="history-info">
                <h3>${escapeHTML(grade.lesson)}</h3>
                <p>Vize: ${grade.midterm} | Final: ${grade.final}</p>
                ${grade.passingGrade !== null
                    ? `<p>Geçme Notu: ${grade.passingGrade}</p>`
                    : ""}
                ${statusHTML}
            </div>

            <div class="history-average">
                ${grade.average.toFixed(2)}
                <small>Ortalama</small>
            </div>

            <div class="history-actions">
                <button class="delete-btn"
                    data-id="${escapeHTML(grade.id)}"
                    type="button">
                    Sil
                </button>
            </div>
        `;

        historyList.appendChild(historyItem);
    });
}

// NOT HESAPLAMA FORMU

if (gradeForm) {

    gradeForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const lessonInput = document.getElementById("lesson").value.trim();
        const midtermInput = document.getElementById("midterm").value;
        const finalInput = document.getElementById("final").value;
        const passingInput = document.getElementById("passingGrade").value;

        if (midtermInput === "" || finalInput === "") {
            alert("Vize ve final notlarını giriniz.");
            return;
        }

        const midterm = Number(midtermInput);
        const final = Number(finalInput);

        const passingGrade = passingInput === ""
            ? null
            : Number(passingInput);

        if (
            !Number.isFinite(midterm) ||
            !Number.isFinite(final) ||
            midterm < 0 || midterm > 100 ||
            final < 0 || final > 100
        ) {
            alert("Notlar 0 ile 100 arasında olmalıdır.");
            return;
        }

        if (
            passingGrade !== null &&
            (!Number.isFinite(passingGrade) ||
             passingGrade < 0 || passingGrade > 100)
        ) {
            alert("Geçme notu 0 ile 100 arasında olmalıdır.");
            return;
        }

        const average = calculateGrade(midterm, final);

        const newGrade = {
            id: Date.now().toString(),
            lesson: lessonInput || "İsimsiz Ders",
            midterm: midterm,
            final: final,
            passingGrade: passingGrade,
            average: average
        };

        showResult(newGrade);

        gradeHistory.unshift(newGrade);

        saveHistory();

        displayHistory();

        gradeForm.reset();
    });
}

// TEK BİR DERSİ SİLME

if (historyList) {

    historyList.addEventListener("click", function(event) {

        if (event.target.classList.contains("delete-btn")) {

            const id = event.target.dataset.id;

            gradeHistory = gradeHistory.filter(function(grade) {
                return grade.id !== id;
            });

            saveHistory();
            displayHistory();
        }
    });
}

// TÜM GEÇMİŞİ TEMİZLEME

if (clearHistoryButton) {

    clearHistoryButton.addEventListener("click", function() {

        if (gradeHistory.length === 0) return;

        const confirmation = confirm(
            "Bütün hesaplama geçmişini silmek istiyor musunuz?"
        );

        if (confirmation) {
            gradeHistory = [];
            saveHistory();
            displayHistory();
        }
    });
}

// İLETİŞİM FORMU

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        const contactResult = document.getElementById("contactResult");

        if (!name || !email || !subject || !message) {

            contactResult.className = "contact-error";
            contactResult.textContent =
                "Lütfen bütün alanları doldurun.";

            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            contactResult.className = "contact-error";
            contactResult.textContent =
                "Geçerli bir e-posta adresi giriniz.";

            return;
        }

        contactResult.className = "contact-success";

        contactResult.textContent =
            "Teşekkürler " + name +
            "! Formunuz başarıyla kontrol edildi.";

        contactForm.reset();
    });
}

// SAYFA AÇILDIĞINDA GEÇMİŞİ GÖSTER

displayHistory();
