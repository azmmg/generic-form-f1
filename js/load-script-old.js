// --- Configuration Constants ---
// These constants define the behavior and targets for the form creation and submission.

/**
 * @const {string} myFormAction
 * @description A decoy or unique identifier for the form's 'action' attribute.
 *              Using a random component can help in scenarios like preventing caching
 *              or simple bot detection, though it's not a robust security measure.
 *              Example: "mailform-a2xfty.php"
 */
const myFormAction = `mailform-${Math.random().toString(36).slice(-6)}.php`;

/**
 * @const {string} myFormNode
 * @description The ID of the HTML element (e.g., a <div>) where the generated form
 *              will be appended. This element must exist in the HTML structure.
 *              Example: "container1"
 */
const myFormNode = 'container1'; // Parent element of the form (must be in HTML)

/**
 * @const {string} myFormHandler
 * @description The URL of the backend script that will receive and process the
 *              submitted form data. This is the actual endpoint for form submission.
 *              Example: "/formhandler.php" or "https://example.com/api/submit-form"
 */
const myFormHandler = '/formhandler.php'; // Replace with your actual backend endpoint URL.

/**
 * @const {string} myFormCreator
 * @description The path to the JavaScript file responsible for creating the HTML
 *              structure of the form. This script should define the `appendFormToNode` function.
 *              Example: "js/general-form-create.js"
 */
const myFormCreator = 'js/general-form-create.js';

/**
 * @const {string} myFormOriginValue
 * @description The value for the hidden 'formorigin' field. This helps identify
 *              the source of the form submission if the same form handler is used
 *              for multiple forms.
 *              Example: "contact-page-sidebar-form-old"
 */
const myFormOriginValue = 'contact-page-main-form-old';


// --- Update HTML Placeholders (Optional) ---
// If there are <span> elements with IDs 'sp1' and 'sp2' in the HTML,
// their content will be updated to show the configured formAction and formHandler.
// This is primarily for demonstration or debugging purposes.
const sp1Element = document.getElementById('sp1');
const sp2Element = document.getElementById('sp2');

if (sp1Element) {
    sp1Element.textContent = myFormAction;
}
if (sp2Element) {
    sp2Element.textContent = myFormHandler;
}

/**
 * Loads necessary scripts and initializes the form.
 * This function orchestrates the loading of the form creation script
 * and then calls functions to build and set up event handling for the form.
 * This version is a simpler, non-Promise based loader.
 *
 * @param {string} formNodeId - The ID of the DOM element where the form will be appended.
 * @param {string} targetFormAction - The 'action' attribute for the created form.
 * @param {string} backendFormHandler - The URL of the backend script for form data processing.
 * @param {string} formCreatorScriptPath - Path to the script that defines `appendFormToNode`.
 * @param {string} formOriginId - The value to be used for the 'formorigin' hidden field.
 */
function loadScriptAndAppendForm(formNodeId, targetFormAction, backendFormHandler, formCreatorScriptPath, formOriginId) {
    /**
     * Dynamically loads a script by creating a <script> tag and appending it to the document's <head>.
     *
     * @param {string} src - The source URL of the script to load.
     * @param {function} callback - A function to be executed once the script has loaded successfully.
     */
    function loadScript(src, callback) {
        const script = document.createElement('script');
        script.src = src; // Set the source of the script.
        script.onload = callback; // Assign the callback function to the onload event.
        script.onerror = () => console.error(`Failed to load script: ${src}`); // Log an error if script loading fails.
        document.head.appendChild(script); // Append the script to the head to initiate loading.
    }

    /**
     * Initializes the form. This function is intended to be called after `formCreatorScriptPath`
     * has been successfully loaded. It calls `appendFormToNode` to build the form HTML,
     * and then `handleForm` to set up validation and submission logic.
     */
    function initializeForm() {
        // Check if `appendFormToNode` function is available (should be defined in the loaded `formCreatorScriptPath`).
        if (typeof appendFormToNode === 'function') {
            appendFormToNode(formNodeId, targetFormAction, formOriginId); // Create and append the form HTML.

            // Check if `handleForm` function is available (should be defined in `form-action.js`, typically loaded via HTML).
            if (typeof handleForm === 'function') {
                handleForm(targetFormAction, backendFormHandler); // Set up form validation and AJAX submission.
            } else {
                // Log an error if `handleForm` is not found. This usually indicates `form-action.js` isn't loaded.
                console.error("handleForm is not defined or is not a function. Ensure form-action.js is loaded.");
            }
        } else {
            // Log an error if `appendFormToNode` is not found. This indicates an issue with `formCreatorScriptPath`.
            console.error(`appendFormToNode is not defined or is not a function. Ensure ${formCreatorScriptPath} is loaded and correct.`);
        }
    }

    // Defer script loading until the DOM is fully parsed, or load immediately if already parsed.
    if (document.readyState === 'loading') {
        // If the document is still loading, wait for the DOMContentLoaded event before loading the form creator script.
        document.addEventListener('DOMContentLoaded', () => loadScript(formCreatorScriptPath, initializeForm));
    } else {
        // If the DOM is already fully loaded, load the form creator script immediately.
        // Note: The original code had 'general-form-create.js' hardcoded here. Using formCreatorScriptPath for consistency.
        loadScript(formCreatorScriptPath, initializeForm);
    }
}

// --- Initiate Form Loading ---
// Call the main function to start the process of loading scripts and appending the form
// using the configured constants.
loadScriptAndAppendForm(myFormNode, myFormAction, myFormHandler, myFormCreator, myFormOriginValue);
