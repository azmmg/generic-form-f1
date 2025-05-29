/**
 * Initializes and handles the form submission process.
 * It sets up event listeners, validates form data, and sends it to a specified backend handler.
 *
 * @param {string} formAction - The value of the 'action' attribute of the form to be handled.
 *                              This is used to select the correct form element on the page.
 * @param {string} formHandler - The URL of the backend script that will process the form data.
 */
function handleForm(formAction,formHandler) {
    // Select the form element using the 'action' attribute.
    const form = document.querySelector(`form[action="${formAction}"]`);
    if (!form) {
        // Log an error if the form element cannot be found.
        console.error("Form element not found for action: " + formAction);
        return;
    }

    // Check for the 'formorigin' field, which helps identify the source of the form submission.
    const formOriginField = document.getElementById('formorigin');
    if (!formOriginField?.value) {
        // Log an error if the 'formorigin' field is missing or empty.
        console.error("Form origin not specified or field not found!");
        return;
    }

    // Get the div that contains the form, used for appending a spinner.
    const formDiv = document.getElementById('formdiv');
    // Store the backend handler URL.
    const MAILFORMHANDLER = formHandler;

    // Add an event listener for the 'submit' event on the form.
    form.addEventListener('submit', function (event) {
        event.preventDefault(); // Prevent the default form submission behavior (page reload).
        appendSpinner(); // Display a loading spinner.

        // Clear any existing error messages from previous submissions.
        clearErrors('name-group');
        clearErrors('email-group');
        clearErrors('betreff-group'); // 'betreff' means 'subject' in German.

        // Retrieve the current values from the form fields.
        // It tries to find elements by specific IDs first, then by more generic 'contact-' prefixed IDs.
        const nameField = document.getElementById('name') || document.getElementById('contact-name');
        const emailField = document.getElementById('email') || document.getElementById('contact-email');
        const betreffField = document.getElementById('betreff') || document.getElementById('contact-betreff');
        const messageField = document.getElementById('message') || document.getElementById('contact-message');

        // Construct the formData object with values from the form.
        const formData = {
            name: nameField ? nameField.value.trim() : '',
            email: emailField ? emailField.value.trim() : '',
            betreff: betreffField ? betreffField.value.trim() : '',
            // Safely access formorigin value, default if not found or not set
            formorigin: document.getElementById('formorigin')?.value.trim() || 'contactform',
            message: messageField ? messageField.value.trim() : ''
        };

        console.log("Form Data before sending:", formData); // Log the data for debugging.

        // Validate the collected form data.
        if (!validateForm(formData)) {
            removeSpinner(); // If validation fails, remove the spinner and stop.
            return;
        }

        // If validation is successful, send the form data to the backend.
        sendFormData(formData);
    });

    /**
     * Validates the form data.
     * Checks for the presence of name, a valid email format, and a subject.
     * Displays error messages for invalid fields.
     *
     * @param {object} formData - The data collected from the form.
     * @param {string} formData.name - The user's name.
     * @param {string} formData.email - The user's email address.
     * @param {string} formData.betreff - The subject of the message.
     * @returns {boolean} True if the form data is valid, false otherwise.
     */
    function validateForm(formData) {
        let isValid = true; // Assume the form is valid initially.

        // Check if the name field is empty.
        if (!formData.name) {
            showError('name-group', 'Bitte geben Sie Ihren Namen ein.'); // "Please enter your name."
            isValid = false;
        }

        // Check if the email field is empty or the email format is invalid.
        if (!formData.email || !validateEmail(formData.email)) {
            showError('email-group', 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'); // "Please enter a valid email address."
            isValid = false;
        }

        // Check if the subject field ('betreff') is empty.
        if (!formData.betreff) {
            showError('betreff-group', 'Bitte geben Sie einen Betreff ein.'); // "Please enter a subject."
            isValid = false;
        }

        return isValid;
    }

    /**
     * Validates an email address using a regular expression.
     *
     * @param {string} email - The email address to validate.
     * @returns {boolean} True if the email is valid, false otherwise.
     */
    function validateEmail(email) {
        // Regular expression for basic email validation.
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    /**
     * Sends the form data to the backend using an AJAX POST request.
     *
     * @param {object} formData - The validated data collected from the form.
     */
    function sendFormData(formData) {
        const xhr = new XMLHttpRequest(); // Create a new AJAX request.
        xhr.open('POST', MAILFORMHANDLER, true); // Configure it as a POST request to the backend handler, asynchronous.
        xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8'); // Set the content type to JSON.

        // Define what happens when the state of the request changes.
        xhr.onreadystatechange = function () {
            // Check if the request is complete (readyState === 4).
            if (xhr.readyState === XMLHttpRequest.DONE) {
                removeSpinner(); // Remove the spinner once the request is done.
                handleResponse(xhr); // Process the server's response.
            }
        };

        // Send the form data as a JSON string.
        xhr.send(JSON.stringify(formData));
    }

    /**
     * Handles the server's response after form submission.
     * Parses the JSON response and displays success or error messages.
     *
     * @param {XMLHttpRequest} xhr - The XMLHttpRequest object containing the server's response.
     */
    function handleResponse(xhr) {
        try {
            console.log("Server Response:", xhr.status, xhr.responseText); // Log server status and response text for debugging.

            // Handle specific HTTP status codes, e.g., 422 for Unprocessable Entity (validation error on server).
            if (xhr.status === 422) {
                console.error('Validation error (422): ', xhr.responseText);
                // Display a generic error message for 422 errors.
                form.insertAdjacentHTML('beforeend', '<div class="alert alert-danger">Bitte füllen Sie alle erforderlichen Felder aus oder korrigieren Sie die Eingaben.</div>'); // "Please fill in all required fields or correct the entries."
                return;
            }

            // Attempt to parse the response text as JSON.
            // An empty responseText can cause an error with JSON.parse().
            if (!xhr.responseText) {
                console.error('Empty response from server.');
                form.insertAdjacentHTML('beforeend', '<div class="alert alert-danger">Leere Antwort vom Server erhalten.</div>'); // "Received empty response from server."
                return;
            }
            const data = JSON.parse(xhr.responseText);

            // If the server indicates failure and provides specific field errors.
            if (data && typeof data === 'object' && !data.success && data.errors) {
                // Iterate over the errors and display them next to the respective fields.
                Object.keys(data.errors).forEach(field => {
                    showError(`${field}-group`, data.errors[field]);
                });
            } else if (data && typeof data === 'object' && data.success && data.message) {
                // If the server indicates success, replace the form with a success message.
                form.innerHTML = `<div class="alert alert-success">Erfolg: ${data.message}</div>`; // "Success: [message]"
            } else if (data && typeof data === 'object' && data.success) {
                 // If success is true but no specific message is provided.
                 form.innerHTML = `<div class="alert alert-success">Ihre Anfrage wurde erfolgreich gesendet.</div>`; // "Your request was sent successfully."
            } else {
                // Fallback for other scenarios, like malformed JSON or unexpected server response structure
                console.error('Unexpected server response format:', data);
                form.insertAdjacentHTML('beforeend', '<div class="alert alert-danger">Antwort vom Server konnte nicht verarbeitet werden. Bitte versuchen Sie es später noch einmal.</div>'); // "Could not process server response. Please try again later."
            }
        } catch (error) {
            // Catch errors from parsing JSON or other unexpected issues.
            console.error('Error parsing server response or handling response:', error, xhr.responseText);
            // Display a generic error message to the user.
            form.insertAdjacentHTML('beforeend', '<div class="alert alert-danger">Es ist ein Fehler bei der Verarbeitung der Serverantwort aufgetreten. Bitte versuchen Sie es später noch einmal.</div>'); // "An error occurred while processing the server response. Please try again later."
        }
    }

    /**
     * Displays an error message for a specific form field group.
     * Adds error styling to the group and appends the message.
     *
     * @param {string} groupId - The ID of the form group element (e.g., 'name-group').
     * @param {string} message - The error message to display.
     */
    function showError(groupId, message) {
        const group = document.getElementById(groupId);
        if (!group) {
            console.warn("Element with ID not found for showError:", groupId);
            return; // Do nothing if the group element isn't found.
        }
        group.classList.add('has-error'); // Add a class for error styling.
        // Insert the error message HTML into the group.
        // Ensure not to duplicate messages if called multiple times.
        if (!group.querySelector('.help-block')) {
            group.insertAdjacentHTML('beforeend', `<div class="help-block">${message}</div>`);
        }
    }

    /**
     * Clears error messages and styling from a specific form field group.
     *
     * @param {string} groupId - The ID of the form group element (e.g., 'name-group').
     */
    function clearErrors(groupId) {
        const group = document.getElementById(groupId);
        if (!group) {
            // console.warn("Element with ID not found for clearErrors:", groupId); // Optional: warning if element not found
            return; // Do nothing if the group element isn't found.
        }
        group.classList.remove('has-error'); // Remove error styling.
        // Find and remove all 'help-block' elements (error messages) within the group.
        const helpBlocks = group.querySelectorAll('.help-block');
        helpBlocks.forEach(block => block.remove());
    }

    /**
     * Appends a loading spinner to the form container.
     * This indicates to the user that the form is being processed.
     */
    function appendSpinner() {
        if (!formDiv) {
            console.warn("formDiv not found for appendSpinner. Spinner not shown.");
            return; // Do nothing if the form container isn't found.
        }
        // Check if a spinner already exists
        if (formDiv.querySelector('.spinner')) {
            return;
        }
        const spinner = document.createElement('div');
        spinner.className = 'spinner'; // Assign a class for styling the spinner.
        // Set the HTML content for the spinner, including an image and text.
        spinner.innerHTML = '<img src="images/spinner.gif" alt="Loading..." width="64" height="64"> Ihre Nachricht wird gesendet.'; // "Your message is being sent."
        formDiv.appendChild(spinner); // Add the spinner to the form container.
    }

    /**
     * Removes the loading spinner from the form container.
     */
    function removeSpinner() {
        if (!formDiv) {
             // console.warn("formDiv not found for removeSpinner."); // Optional: warning if element not found
            return; // Do nothing if the form container isn't found.
        }
        // Find the spinner element within the form container.
        const spinner = formDiv.querySelector('.spinner');
        if (spinner) {
            formDiv.removeChild(spinner); // Remove the spinner if found.
        }
    }
}
