let books = JSON.parse(localStorage.getItem("books")) || [
  { id: 1, name: "Introduction to C++", author: "E. Balagurusamy", category: "Computer Science", total: 5, available: 5 },
  { id: 2, name: "HTML and CSS", author: "Jon Duckett", category: "Computer Science", total: 4, available: 4 },
  { id: 3, name: "Mathematics", author: "R.S. Aggarwal", category: "Mathematics", total: 3, available: 3 }
];


let issued = JSON.parse(localStorage.getItem("issued")) || [];


// Cleanup: remove "Fifty Shades of Grey" and its issue records from saved data
const removeTitle = "fifty shades of grey";
const removedIds = books
  .filter(function (b) { return b.name.trim().toLowerCase() === removeTitle; })
  .map(function (b) { return b.id; });
books = books.filter(function (b) { return !removedIds.includes(b.id); });
issued = issued.filter(function (i) {
  return !removedIds.includes(i.bookId) && String(i.bookName).trim().toLowerCase() !== removeTitle;
});
localStorage.setItem("books", JSON.stringify(books));
localStorage.setItem("issued", JSON.stringify(issued));


const categoryStyle = {
  "Computer Science": { icon: "💻", bg: "linear-gradient(135deg,#6366f1,#8b5cf6)" },
  "Science":          { icon: "🔬", bg: "linear-gradient(135deg,#10b981,#06b6d4)" },
  "Mathematics":      { icon: "📐", bg: "linear-gradient(135deg,#f59e0b,#ef4444)" },
  "Literature":       { icon: "📜", bg: "linear-gradient(135deg,#ec4899,#f43f5e)" },
  "History":          { icon: "🏛️", bg: "linear-gradient(135deg,#78716c,#a16207)" }
};


function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}


function showToast(message, type) {
  const box = document.getElementById("toastBox");
  const toast = document.createElement("div");
  toast.className = "toast-msg" + (type === "error" ? " error" : "");
  toast.textContent = message;
  box.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3000);
}


function saveData() {
  localStorage.setItem("books", JSON.stringify(books));
  localStorage.setItem("issued", JSON.stringify(issued));
}


function displayBooks() {
  let list = document.getElementById("bookList");
  let search = document.getElementById("searchBook").value.toLowerCase();


  list.innerHTML = "";


  let filteredBooks = books.filter(function (book) {
    return book.name.toLowerCase().includes(search) ||
           book.author.toLowerCase().includes(search);
  });


  filteredBooks.forEach(function (book) {
    let style = categoryStyle[book.category] || { icon: "📖", bg: "linear-gradient(135deg,#64748b,#334155)" };
    let inStock = book.available > 0;


    list.innerHTML += `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="book-card">
          <div class="book-cover" style="background:${style.bg}">${style.icon}</div>
          <div class="book-body">
            <h4>${escapeHTML(book.name)}</h4>
            <div class="book-author">by ${escapeHTML(book.author)}</div>
            <span class="cat-badge">${escapeHTML(book.category)}</span>
            <div class="copies ${inStock ? "in" : "out"}">
              ${inStock ? "● " + book.available + " of " + book.total + " copies available" : "● Currently unavailable"}
            </div>
            <button class="btn btn-select" ${inStock ? "" : "disabled"} onclick="selectBook(${book.id})">
              ${inStock ? "Select Book" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    `;
  });


  if (filteredBooks.length === 0) {
    list.innerHTML = "<p class='text-center text-muted'>No books found.</p>";
  }


  updateInformation();
  updateBookOptions();
}


function addBook(event) {
  event.preventDefault();


  let name = document.getElementById("bookName").value.trim();
  let author = document.getElementById("authorName").value.trim();
  let category = document.getElementById("category").value;
  let copies = Number(document.getElementById("copies").value);


  if (copies <= 0 || !Number.isInteger(copies)) {
    showToast("Enter a valid number of copies.", "error");
    return;
  }


  books.push({
    id: Date.now(),
    name: name,
    author: author,
    category: category,
    total: copies,
    available: copies
  });


  saveData();
  showToast("Book added successfully!");
  event.target.reset();
  displayBooks();
}


function updateInformation() {
  let total = books.reduce(function (sum, book) { return sum + book.total; }, 0);
  let available = books.reduce(function (sum, book) { return sum + book.available; }, 0);


  document.getElementById("totalBooks").innerText = total;
  document.getElementById("availableBooks").innerText = available;
  document.getElementById("issuedBooks").innerText = issued.length;
}


function updateBookOptions() {
  let select = document.getElementById("issueBookName");
  let selectedValue = select.value;


  select.innerHTML = '<option value="">Select Book</option>';


  books.forEach(function (book) {
    if (book.available > 0) {
      let option = document.createElement("option");
      option.value = book.id;
      option.textContent = book.name;
      select.appendChild(option);
    }
  });


  if ([...select.options].some(function (o) { return o.value === selectedValue; })) {
    select.value = selectedValue;
  }
}


function selectBook(id) {
  document.getElementById("issueBookName").value = id;
  document.getElementById("issueBook").scrollIntoView({ behavior: "smooth" });
}


function issueBook(event) {
  event.preventDefault();


  let student = document.getElementById("studentName").value.trim();
  let bookId = Number(document.getElementById("issueBookName").value);


  let book = books.find(function (item) { return item.id === bookId; });


  if (!book || book.available <= 0) {
    showToast("Book is not available!", "error");
    return;
  }


  book.available--;


  issued.push({
    id: Date.now(),
    student: student,
    bookId: book.id,
    bookName: book.name,
    date: new Date().toLocaleDateString("en-IN")
  });


  saveData();
  showToast("Book issued successfully!");
  event.target.reset();
  displayBooks();
  displayIssuedBooks();
}


function displayIssuedBooks() {
  let list = document.getElementById("issuedList");
  list.innerHTML = "";


  if (issued.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted py-4">No books issued yet.</td>
      </tr>
    `;
    return;
  }


  issued.forEach(function (item) {
    list.innerHTML += `
      <tr>
        <td>${escapeHTML(item.student)}</td>
        <td>${escapeHTML(item.bookName)}</td>
        <td>${item.date || "—"}</td>
        <td>
          <button class="btn btn-return" onclick="returnBook(${item.id})">Return Book</button>
        </td>
      </tr>
    `;
  });
}


function returnBook(id) {
  let index = issued.findIndex(function (item) { return item.id === id; });


  if (index === -1) {
    return;
  }


  let book = books.find(function (item) { return item.id === issued[index].bookId; });


  if (book) {
    book.available++;
  }


  issued.splice(index, 1);
  saveData();


  showToast("Book returned successfully!");
  displayBooks();
  displayIssuedBooks();
}


function contactUs(event) {
  event.preventDefault();
  showToast("Your message has been submitted successfully!");
  event.target.reset();
}


displayBooks();
displayIssuedBooks();