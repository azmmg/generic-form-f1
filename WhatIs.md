# What the README says

The README describes a **client-side generic contact form** built with HTML, CSS, and JavaScript.

- The form is dynamically generated and inserted into `generic-form.html`.
- It validates inputs in the browser, then submits the data asynchronously as JSON via AJAX.
- The backend endpoint, form fields, styles, and a hidden `formorigin` tracking value are configurable.
- The form displays success or error responses returned by the backend.
- The backend must accept JSON POST requests, validate and sanitize the data, process it, and return a JSON response.
- The form can be run by opening `generic-form.html` in a browser.
- A cURL example is provided for testing the backend independently.