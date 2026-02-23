/**
 * Dynamically creates a contact form and appends it to a specified DOM node.
 * The form includes fields for name, email, subject, message, and a hidden field for form origin.
 * Each field is created with appropriate labels, input types, and attributes.
 *
 * @param {string} nodeId - The ID of the HTML element to which the form will be appended.
 *                          If an element with this ID is not found, an error is logged.
 * @param {string} formAction - The URL where the form data will be submitted. This is assigned
 *                              to the 'action' attribute of the form.
 * @param {string} formOriginValue - The value for the hidden 'formorigin' field. This helps
 *                                   in identifying the source of the form submission.
 */
function appendFormToNode(nodeId, formAction, formOriginValue) {
    // Ensure the target node where the form will be appended exists.
    const targetNode = document.getElementById(nodeId);
    if (!targetNode) {
        // Log an error and exit if the target node is not found.
        console.error(`Node with ID '${nodeId}' not found.`);
        return;
    }

    // Create the main div container for the form. This helps in grouping and styling.
    const formDiv = document.createElement('div');
    formDiv.id = 'formdiv'; // Assign an ID for potential styling or manipulation.

    // Create the form element.
    const form = document.createElement('form');
    form.action = formAction; // Set the submission URL.
    form.method = 'post'; // Specify the HTTP method for submission.
    form.setAttribute('data-form-id', 'contact'); // Add a data attribute for identification.

    // --- Create and append the Name field group ---
    const nameGroup = document.createElement('div');
    nameGroup.className = 'form-group'; // Assign class for styling (e.g., Bootstrap).
    nameGroup.id = 'name-group'; // ID for targeting error messages.
    form.appendChild(nameGroup);

    const nameLabel = document.createElement('label');
    nameLabel.setAttribute('for', 'name'); // Link label to the input field.
    nameLabel.textContent = 'Name *'; // Label text, asterisk indicates required.
    nameGroup.appendChild(nameLabel);

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'form-control'; // Class for styling.
    nameInput.id = 'name'; // ID for label association and JavaScript access.
    nameInput.name = 'name'; // Name attribute for form submission.
    nameInput.autocomplete = 'name'; // Assist browser autofill.
    nameInput.required = true; // HTML5 validation: field must be filled.
    nameGroup.appendChild(nameInput);

    // --- Create and append the Email field group ---
    const emailGroup = document.createElement('div');
    emailGroup.className = 'form-group';
    emailGroup.id = 'email-group';
    form.appendChild(emailGroup);

    const emailLabel = document.createElement('label');
    emailLabel.setAttribute('for', 'email');
    emailLabel.textContent = 'E-Mail *'; // "E-Mail" is German for Email.
    emailGroup.appendChild(emailLabel);

    const emailInput = document.createElement('input');
    emailInput.type = 'email'; // Input type for email validation.
    emailInput.className = 'form-control';
    emailInput.id = 'email';
    emailInput.name = 'email';
    emailInput.autocomplete = 'email';
    emailInput.required = true;
    emailGroup.appendChild(emailInput);

    // --- Create and append the Subject ('Betreff') field group ---
    const betreffGroup = document.createElement('div');
    betreffGroup.className = 'form-group';
    betreffGroup.id = 'betreff-group'; // 'Betreff' is German for Subject.
    form.appendChild(betreffGroup);

    const betreffLabel = document.createElement('label');
    betreffLabel.setAttribute('for', 'betreff');
    betreffLabel.textContent = 'Betreff *';
    betreffGroup.appendChild(betreffLabel);

    const betreffInput = document.createElement('input');
    betreffInput.type = 'text';
    betreffInput.className = 'form-control';
    betreffInput.id = 'betreff';
    betreffInput.name = 'betreff';
    betreffInput.required = true;
    betreffGroup.appendChild(betreffInput);

    // --- Create and append the Message field group ---
    const messageGroup = document.createElement('div');
    messageGroup.className = 'form-group';
    messageGroup.id = 'message-group';
    form.appendChild(messageGroup);

    const messageLabel = document.createElement('label');
    messageLabel.setAttribute('for', 'message');
    messageLabel.textContent = 'Nachricht'; // "Nachricht" is German for Message.
    messageGroup.appendChild(messageLabel);

    const messageTextarea = document.createElement('textarea');
    messageTextarea.className = 'form-control';
    messageTextarea.id = 'message';
    messageTextarea.name = 'message';
    messageTextarea.rows = 5; // Set the visible number of lines in the textarea.
    // Message is not set to required, allowing submission without a message.
    messageGroup.appendChild(messageTextarea);

    // --- Create and append the hidden input for Form Origin ---
    const formOriginInput = document.createElement('input');
    formOriginInput.type = 'hidden'; // Hidden field, not visible to the user.
    formOriginInput.id = 'formorigin';
    formOriginInput.name = 'formorigin';
    formOriginInput.value = formOriginValue || 'contact-page-main-form'; // Use provided value or a default.
    formOriginInput.required = true; // Important for tracking form source.
    form.appendChild(formOriginInput);

    // --- Create and append the Submit button ---
    const submitButton = document.createElement('button');
    submitButton.type = 'submit';
    submitButton.textContent = 'Nachricht senden'; // "Nachricht senden" means "Send message".
    form.appendChild(submitButton);

    // Append the fully constructed form to the form's div container.
    formDiv.appendChild(form);

    // Append the div container (now holding the form) to the specified target node in the DOM.
    targetNode.appendChild(formDiv);
}
