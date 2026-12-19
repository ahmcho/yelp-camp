// YelpCamp front-end behaviour: theme switch, tooltips, delete confirmation and form validation.
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "yelpcamp-theme";

  // Theme switch: light / dark, stored per browser and defaulting to the OS setting.
  var themeButton = document.getElementById("theme-toggle");

  function readStoredTheme() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function storeTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* private mode: ignore */ }
  }

  function applyTheme(theme) {
    root.setAttribute("data-bs-theme", theme);
    if (themeButton) {
      var icon = themeButton.querySelector("i");
      icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
    }
  }

  if (themeButton) {
    applyTheme(root.getAttribute("data-bs-theme") || readStoredTheme() || "light");
    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      storeTheme(next);
      applyTheme(next);
    });
  }

  // Tooltips (Bootstrap 5 components).
  if (window.bootstrap) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
      new bootstrap.Tooltip(el);
    });
  }

  // Delete confirmation: forms marked with data-confirm ask first in a Bootstrap modal.
  var modalEl = document.getElementById("confirmModal");
  if (modalEl && window.bootstrap) {
    var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    var body = document.getElementById("confirmModalBody");
    var okButton = document.getElementById("confirmModalOk");
    var pendingForm = null;

    document.querySelectorAll("form[data-confirm]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        pendingForm = form;
        body.textContent = form.getAttribute("data-confirm");
        modal.show();
      });
    });

    okButton.addEventListener("click", function () {
      modal.hide();
      if (pendingForm) {
        // form.submit() skips the submit listener, so the confirmed form is sent once
        pendingForm.submit();
      }
    });
  }

  // Bootstrap validation styles: block invalid submissions and show feedback.
  document.querySelectorAll("form.needs-validation").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
        // show the browser's message for controls Bootstrap cannot style, such as the star group
        form.reportValidity();
      }
      form.classList.add("was-validated");
    });
  });

  // Star rating: keep the "N of 5 stars" text in step with the chosen star.
  var ratingText = document.getElementById("rating-text");
  var ratingInputs = document.querySelectorAll('input[name="review[rating]"]');
  if (ratingText && ratingInputs.length) {
    var describeRating = function () {
      var checked = document.querySelector('input[name="review[rating]"]:checked');
      ratingText.textContent = checked ? checked.value + " of 5 stars" : "Select a rating";
    };
    ratingInputs.forEach(function (input) {
      input.addEventListener("change", describeRating);
    });
    describeRating();
  }
})();
