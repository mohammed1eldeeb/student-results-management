/**
 * كلاس يمثل بيانات الطالب ونتائجه الأكاديمية مع التغليف وحماية المدخلات.
 */
class Student {
  #id;
  #name;
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    this.#id = id;
    this.name = name;
    this.grades = grades;
    this.attendance = attendance;
  }

  get id() {
    return this.#id;
  }

  get name() {
    return this.#name;
  }

  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("يرجى إدخال اسم الطالب.");
    }
    this.#name = value.trim();
  }

  get grades() {
    return [...this.#grades];
  }

  set grades(gradesArray) {
    if (!Array.isArray(gradesArray) || gradesArray.length !== 3) {
      throw new Error("يجب إدخال درجات 3 مواد.");
    }

    const validatedGrades = Array.from(gradesArray, (grade, index) => {
      if (
        grade === "" ||
        grade === null ||
        grade === undefined ||
        (typeof grade === "string" && grade.trim() === "")
      ) {
        throw new Error(`يرجى عدم ترك حقل درجة المادة ${index + 1} فارغاً.`);
      }

      const numericGrade = parseScore(grade);
      if (!Number.isFinite(numericGrade) || numericGrade < 0 || numericGrade > 100) {
        throw new Error(
          `درجة المادة ${index + 1} غير صالحة: يجب أن تكون بين 0 و 100.`
        );
      }

      return numericGrade;
    });

    this.#grades = validatedGrades;
  }

  get attendance() {
    return this.#attendance;
  }

  set attendance(value) {
    if (
      value === "" ||
      value === null ||
      value === undefined ||
      (typeof value === "string" && value.trim() === "")
    ) {
      throw new Error("يرجى عدم ترك حقل نسبة الحضور فارغاً.");
    }

    const numericAttendance = parseScore(value);
    if (
      !Number.isFinite(numericAttendance) ||
      numericAttendance < 0 ||
      numericAttendance > 100
    ) {
      throw new Error("نسبة الحضور غير صالحة: يجب أن تكون بين 0 و 100.");
    }

    this.#attendance = numericAttendance;
  }

  /**
   * حساب متوسط درجات الطالب باستخدام reduce.
   */
  calculateAverage() {
    const total = this.#grades.reduce((sum, grade) => sum + grade, 0);
    return total / this.#grades.length;
  }

  /**
   * تحديد التقدير بالحروف بناءً على المتوسط.
   */
  getGrade(average = this.calculateAverage()) {
    if (average >= 90) {
      return "A";
    } else if (average >= 80) {
      return "B";
    } else if (average >= 70) {
      return "C";
    } else if (average >= 60) {
      return "D";
    } else if (average >= 50) {
      return "E";
    } else {
      return "F";
    }
  }

  /**
   * تحديد النتيجة النهائية بناءً على المتوسط ونسبة الحضور.
   */
  getFinalResult() {
    if (this.calculateAverage() >= 50 && this.#attendance >= 75) {
      return "ناجح";
    }
    return "يحتاج مراجعة";
  }
}

function parseScore(value) {
  return typeof value === "number" || typeof value === "string"
    ? Number(value)
    : NaN;
}

// المصفوفة الرئيسية لحفظ الطلاب
const studentsList = [];
let mercyReportRequested = false;

// الإمساك بعناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const studentForm = document.getElementById("studentForm");
const mercyCommitteeBtn = document.getElementById("mercyCommitteeBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");

/**
 * تأمين النصوص قبل إدراجها داخل HTML.
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * عرض قائمة الطلاب المضافين على الشاشة.
 */
function renderStudentsList() {
  if (studentsList.length === 0) {
    studentsListBox.innerHTML = `
      <p class="text-muted mb-0 text-center py-3">
        لم يتم إضافة أي طلاب بعد.
      </p>
    `;
    return;
  }

  const itemsHtml = studentsList
    .map((student) => {
      const avg = student.calculateAverage();
      const letterGrade = student.getGrade(avg);
      const finalResult = student.getFinalResult();
      const badgeClass =
        finalResult === "ناجح" ? "bg-success" : "bg-warning text-dark";

      return `
        <div class="student-item mb-2 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <div class="fw-bold">${student.id}. ${escapeHtml(student.name)}</div>
            <small class="text-muted">
              الدرجات: ${student.grades.join(" ، ")} | الحضور: ${student.attendance}%
            </small>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span class="badge bg-light text-dark border">
              المتوسط: ${avg.toFixed(2)} (${letterGrade})
            </span>
            <span class="badge ${badgeClass}">${finalResult}</span>
          </div>
        </div>
      `;
    })
    .join("");

  studentsListBox.innerHTML = itemsHtml;
}

/**
 * تفريغ حقول الإدخال بعد إضافة طالب بنجاح.
 */
function clearInputs() {
  studentForm.reset();
  studentNameInput.focus();
}

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorBox.textContent = "";

  const invalidNumber = [grade1Input, grade2Input, grade3Input, attendanceInput]
    .find((input) => input.validity.badInput);
  if (invalidNumber) {
    errorBox.textContent = "يرجى إدخال رقم صالح في الحقل المحدد.";
    invalidNumber.focus();
    return;
  }

  let newStudent;
  try {
    newStudent = new Student(
      studentsList.length + 1,
      studentNameInput.value,
      [grade1Input.value, grade2Input.value, grade3Input.value],
      attendanceInput.value
    );
  } catch (error) {
    errorBox.textContent = error.message;
    return;
  }

  studentsList.push(newStudent);
  renderStudentsList();
  if (mercyReportRequested) {
    renderMercyReport();
  }
  clearInputs();
});

mercyCommitteeBtn.addEventListener("click", () => {
  mercyReportRequested = true;
  renderMercyReport();
  mercyReportBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

function renderMercyReport() {
  if (studentsList.length === 0) {
    mercyReportBox.innerHTML = `
      <div class="alert alert-warning mb-0" role="status">
        يرجى إضافة طالب واحد على الأقل أولاً قبل تفعيل لجنة الرأفة.
      </div>
    `;
    return;
  }

  // 1. Filter: استخراج الطلاب المتعثرين (متوسطهم بين 40 وأقل من 50)
  const strugglingStudents = studentsList.filter((student) => {
    const avg = student.calculateAverage();
    return avg >= 40 && avg < 50;
  });

  // درع حماية لمنع القسمة على صفر في حال عدم وجود طلاب متعثرين
  if (strugglingStudents.length === 0) {
    mercyReportBox.innerHTML = `
      <div class="alert alert-info mb-0" role="status">
        <strong>عدد الطلاب المتعثرين:</strong> 0 طالب<br />
        لا يوجد طلاب متوسط درجاتهم 40 فأكثر وأقل من 50 لتطبيق الرأفة عليهم.
      </div>
    `;
    return;
  }

  // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب متعثر
  const adjustedAverages = strugglingStudents.map(
    (student) => student.calculateAverage() + 5
  );

  // 3. Reduce: جمع المتوسطات الجديدة وحساب المتوسط العام بعد الرأفة
  const totalAdjusted = adjustedAverages.reduce((sum, avg) => sum + avg, 0);
  const overallAverageAfterMercy = totalAdjusted / adjustedAverages.length;

  const namesListHtml = strugglingStudents
    .map((student, index) => {
      const oldAvg = student.calculateAverage().toFixed(2);
      const newAvg = adjustedAverages[index].toFixed(2);
      return `<li>${escapeHtml(student.name)} (قبل الرأفة: ${oldAvg} ← بعد الرأفة: ${newAvg})</li>`;
    })
    .join("");

  // 4. الطباعة على الشاشة باستخدام Template Literals
  mercyReportBox.innerHTML = `
    <div class="mercy-summary-card">
      <p class="mb-2">
        <strong>عدد الطلاب المتعثرين:</strong> ${strugglingStudents.length}
      </p>
      <p class="mb-1"><strong>أسماء الطلاب المشمولين بالرأفة:</strong></p>
      <ul class="mb-3">${namesListHtml}</ul>
      <p class="mb-0 text-success fw-bold">
        المتوسط العام لدرجاتهم بعد التعديل: ${overallAverageAfterMercy.toFixed(2)}
      </p>
    </div>
  `;
}
