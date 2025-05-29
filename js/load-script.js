/**
 * Asynchronously loads necessary scripts and then appends and initializes the form.
 * This function first loads the `formCreator` script (which should define `appendFormToNode`).
 * Once `appendFormToNode` is available, it calls it to create the form.
 * Then, it ensures `handleForm` (expected to be in `js/form-action.js`, often loaded by HTML)
 * is available and calls it to set up form event handling.
 *
 * @param {string} formNodeId - The ID of the DOM element where the form will be appended.
 * @param {string} targetFormAction - The 'action' attribute for the created form (where it submits).
 * @param {string} backendFormHandler - The URL of the backend script that will process the form data.
 * @param {string} formCreatorScriptPath - The path to the JavaScript file that defines `appendFormToNode`
 *                                         (e.g., 'js/general-form-create.js').
 * @param {string} formOriginValue - The value for the hidden 'formorigin' field.
 * @returns {Promise<void>} A promise that resolves when the form is successfully loaded and initialized,
 *                          or rejects if any script fails to load or required functions are missing.
 */
function loadScriptAndAppendForm(formNodeId, targetFormAction, backendFormHandler, formCreatorScriptPath, formOriginValue) {
    return new Promise((resolve, reject) => {
        /**
         * Dynamically loads a script by creating a <script> tag.
         * @param {string} src - The source URL of the script to load.
         * @param {function} callback - Function to call when the script successfully loads.
         */
        function loadScript(src, callback) {
            const script = document.createElement('script');
            script.src = src;
            script.onload = callback; // Execute callback on successful load.
            script.onerror = () => {
                // Handle script loading errors.
                console.error(`Failed to load script: ${src}`);
                reject(new Error(`Failed to load script: ${src}`));
            };
            document.head.appendChild(script); // Append script to <head> to start loading.
        }

        /**
         * Initializes the form by calling `appendFormToNode` and then `handleForm`.
         * This function is called after the `formCreatorScriptPath` is loaded.
         */
        function initializeForm() {
            // Check if appendFormToNode function is defined (should be from formCreatorScriptPath).
            if (typeof appendFormToNode === 'function') {
                // Create the form.
                appendFormToNode(formNodeId, targetFormAction, formOriginValue);

                // Check if handleForm function is defined (should be from form-action.js, loaded in HTML).
                if (typeof handleForm === 'function') {
                    // Initialize form submission handling.
                    handleForm(targetFormAction, backendFormHandler);
                    resolve(); // Successfully initialized.
                } else {
                    const errorMsg = "handleForm is not defined or is not a function. Ensure form-action.js is loaded.";
                    console.error(errorMsg);
                    reject(new Error(errorMsg));
                }
            } else {
                const errorMsg = `appendFormToNode is not defined or is not a function. Ensure ${formCreatorScriptPath} is loaded and correct.`;
                console.error(errorMsg);
                reject(new Error(errorMsg));
            }
        }

        // Ensure the DOM is fully loaded before trying to load scripts that might manipulate it.
        if (document.readyState === 'loading') {
            // If DOM is still loading, wait for DOMContentLoaded event.
            document.addEventListener('DOMContentLoaded', () => loadScript(formCreatorScriptPath, initializeForm));
        } else {
            // If DOM is already loaded, load the form creator script immediately.
            loadScript(formCreatorScriptPath, initializeForm);
        }
    });
}

/**
 * Main asynchronous function to execute the form loading and initialization process.
 * It also tests for the presence of key functions after attempting to load the form.
 * This acts as an entry point and a simple diagnostic tool.
 */
async function run() {
    try {
        // Define constants for form setup. These might typically come from a configuration object or be hardcoded.
        const formNodeContainerId = 'container1'; // ID of the HTML element to host the form.
        const formActionUrl = `mailform-${Math.random().toString(36).slice(-6)}.php`; // Decoy/unique form action.
        const formHandlerUrl = 'http://192.168.1.53:8088/webforms/mailform.php'; // Actual backend endpoint.
        const formCreatorScript = 'js/general-form-create.js'; // Script to generate form HTML.
        const formOriginId = 'contact-page-main-form-modern'; // Identifier for this form instance.

        // Update placeholder spans in the HTML with current configuration values (for demonstration).
        const sp1 = document.getElementById('sp1');
        const sp2 = document.getElementById('sp2');
        if (sp1) sp1.textContent = formActionUrl;
        if (sp2) sp2.textContent = formHandlerUrl;

        // Call the main function to load scripts and append the form.
        await loadScriptAndAppendForm(formNodeContainerId, formActionUrl, formHandlerUrl, formCreatorScript, formOriginId);
        console.log("Form loading and initialization process started.");

        // Test if the essential functions are defined globally (on window object) after loading.
        // This is a basic check to ensure scripts have loaded and defined their functions.
        const functionsToTest = ['handleForm', 'appendFormToNode', 'loadScriptAndAppendForm'];
        const results = functionsToTest.map(funcName => {
            const isFunction = typeof window[funcName] === 'function';
            return {
                name: funcName,
                isFunction: isFunction,
                status: isFunction ? '🟢 (Available)' : '🔴 (Not Available or Not a Function)'
            };
        });

        // Display the results of the function tests in the console.
        console.log("\n--- Essential Function Availability Test ---");
        results.forEach(result => {
            console.log(`${result.status} ${result.name}`);
        });
        console.log("----------------------------------------\n");

    } catch (error) {
        // Catch and log any errors that occur during the asynchronous operations.
        console.error('An error occurred during the run process:', error);
    }
}

// Execute the main run function to start the process.
run();
