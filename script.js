// Advanced Scientific Calculator with String Functions
// Author: Assistant
// Version: 2.0

class ScientificCalculator {
    constructor() {
        // Initialize calculator state
        this.display = document.getElementById('display');
        this.historyDisplay = document.getElementById('historyDisplay');
        this.expressionDisplay = document.getElementById('expressionDisplay');
        this.memoryDisplay = document.getElementById('memoryDisplay');
        this.angleMode = 'deg'; // deg, rad, grad
        this.memory = 0;
        this.currentInput = '0';
        this.expression = '';
        this.shouldResetDisplay = false;
        this.lastResult = 0;
        
        // String manipulation constants
        this.CONSTANTS = {
            'π': Math.PI,
            'e': Math.E,
            'φ': (1 + Math.sqrt(5)) / 2 // Golden ratio
        };
        
        // Initialize event listeners
        this.initializeEventListeners();
        this.updateDisplay();
        this.updateAngleModeDisplay();
    }

    // ==================== STRING MANIPULATION FUNCTIONS ====================
    
    /**
     * Sanitizes input string by removing invalid characters
     * @param {string} input - The input string to sanitize
     * @returns {string} - Sanitized string
     */
    sanitizeInput(input) {
        // Remove any non-mathematical characters
        return input.replace(/[^0-9+\-*/().πeφ^√!%\s]/g, '');
    }

    /**
     * Parses and processes mathematical expression string
     * @param {string} expr - Mathematical expression
     * @returns {string} - Processed expression ready for evaluation
     */
    parseExpression(expr) {
        let processedExpr = expr.toString();
        
        // Replace display symbols with JavaScript operators
        processedExpr = this.replaceSymbols(processedExpr);
        
        // Handle special functions
        processedExpr = this.processFunctions(processedExpr);
        
        // Handle constants
        processedExpr = this.replaceConstants(processedExpr);
        
        // Process special operators
        processedExpr = this.processSpecialOperators(processedExpr);
        
        return processedExpr;
    }

    /**
     * Replaces display symbols with JavaScript operators
     * @param {string} expr - Expression string
     * @returns {string} - Expression with replaced symbols
     */
    replaceSymbols(expr) {
        const symbolMap = {
            '×': '*',
            '÷': '/',
            '−': '-',
            '√': 'Math.sqrt',
            '∛': 'Math.cbrt',
            '²': '**2',
            '³': '**3',
            '⁻¹': '**(-1)'
        };

        let result = expr;
        for (const [symbol, replacement] of Object.entries(symbolMap)) {
            result = result.split(symbol).join(replacement);
        }
        
        return result;
    }

    /**
     * Replaces mathematical constants in expression
     * @param {string} expr - Expression string
     * @returns {string} - Expression with replaced constants
     */
    replaceConstants(expr) {
        let result = expr;
        for (const [constant, value] of Object.entries(this.CONSTANTS)) {
            // Use regex to replace whole words only
            const regex = new RegExp('\\b' + constant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');
            result = result.replace(regex, value.toString());
        }
        return result;
    }

    /**
     * Processes trigonometric and other mathematical functions
     * @param {string} expr - Expression string
     * @returns {string} - Expression with processed functions
     */
    processFunctions(expr) {
        let result = expr;
        
        // Trigonometric functions with angle conversion
        const trigFunctions = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'];
        
        trigFunctions.forEach(func => {
            const regex = new RegExp(`\\b${func}\\(`, 'g');
            if (this.angleMode === 'deg' && ['sin', 'cos', 'tan'].includes(func)) {
                result = result.replace(regex, `Math.${func}(this.toRadians(`);
            } else if (this.angleMode === 'deg' && ['asin', 'acos', 'atan'].includes(func)) {
                result = result.replace(regex, `this.toDegrees(Math.${func}(`);
            } else {
                result = result.replace(regex, `Math.${func}(`);
            }
        });

        // Hyperbolic functions
        const hyperbolicFunctions = ['sinh', 'cosh', 'tanh'];
        hyperbolicFunctions.forEach(func => {
            const regex = new RegExp(`\\b${func}\\(`, 'g');
            result = result.replace(regex, `Math.${func}(`);
        });

        // Logarithmic functions
        result = result.replace(/\blog10\(/g, 'Math.log10(');
        result = result.replace(/\bln\(/g, 'Math.log(');
        result = result.replace(/\bexp\(/g, 'Math.exp(');

        // Power functions
        result = result.replace(/\bpow10\(/g, 'Math.pow(10,');

        // Other functions
        result = result.replace(/\bsqrt\(/g, 'Math.sqrt(');
        result = result.replace(/\bcbrt\(/g, 'Math.cbrt(');
        result = result.replace(/\babs\(/g, 'Math.abs(');
        result = result.replace(/\bfloor\(/g, 'Math.floor(');
        result = result.replace(/\bceil\(/g, 'Math.ceil(');
        result = result.replace(/\bround\(/g, 'Math.round(');

        return result;
    }

    /**
     * Processes special operators like factorial, percentage, etc.
     * @param {string} expr - Expression string
     * @returns {string} - Expression with processed operators
     */
    processSpecialOperators(expr) {
        let result = expr;
        
        // Handle factorial
        result = result.replace(/(\d+(?:\.\d+)?)!/g, (match, num) => {
            return `this.factorial(${num})`;
        });
        
        // Handle percentage
        result = result.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
        
        // Handle power operator
        result = result.replace(/\^/g, '**');
        
        // Handle reciprocal
        result = result.replace(/reciprocal\(([^)]+)\)/g, '(1/($1))');
        
        return result;
    }

    /**
     * Formats number to string with proper precision
     * @param {number} num - Number to format
     * @returns {string} - Formatted number string
     */
    formatNumber(num) {
        if (isNaN(num)) return 'Error';
        if (!isFinite(num)) return num > 0 ? 'Infinity' : '-Infinity';
        
        // Round to avoid floating point errors
        if (Math.abs(num - Math.round(num)) < 1e-10) {
            num = Math.round(num);
        }
        
        // Handle very large or very small numbers
        if (Math.abs(num) > 1e15 || (Math.abs(num) < 1e-10 && num !== 0)) {
            return num.toExponential(10);
        }
        
        // Format with appropriate decimal places
        const formatted = parseFloat(num.toFixed(12)).toString();
        
        // Add thousands separators for large numbers
        if (Math.abs(num) >= 1000 && !formatted.includes('e')) {
            const parts = formatted.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            return parts.join('.');
        }
        
        return formatted;
    }

    /**
     * Validates mathematical expression string
     * @param {string} expr - Expression to validate
     * @returns {boolean} - True if valid, false otherwise
     */
    validateExpression(expr) {
        // Check for balanced parentheses
        let openParens = 0;
        for (let char of expr) {
            if (char === '(') openParens++;
            if (char === ')') openParens--;
            if (openParens < 0) return false;
        }
        if (openParens !== 0) return false;
        
        // Check for invalid operator sequences
        if (/[+\-*/^]{2,}/.test(expr)) return false;
        
        // Check for invalid decimal points
        if (/\.\d*\./.test(expr)) return false;
        
        return true;
    }

    // ==================== MATHEMATICAL FUNCTIONS ====================
    
    /**
     * Converts degrees to radians
     * @param {number} degrees - Angle in degrees
     * @returns {number} - Angle in radians
     */
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    /**
     * Converts radians to degrees
     * @param {number} radians - Angle in radians
     * @returns {number} - Angle in degrees
     */
    toDegrees(radians) {
        return radians * (180 / Math.PI);
    }

    /**
     * Calculates factorial of a number
     * @param {number} n - Number to calculate factorial
     * @returns {number} - Factorial result
     */
    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        if (n > 170) return Infinity; // Prevent overflow
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    /**
     * Calculates nth root of x
     * @param {number} x - Base number
     * @param {number} n - Root degree
     * @returns {number} - Result
     */
    nthRoot(x, n) {
        return Math.pow(x, 1/n);
    }

    // ==================== CALCULATOR OPERATIONS ====================

    /**
     * Appends value to current input using string operations
     * @param {string} value - Value to append
     */
    appendToDisplay(value) {
        if (this.shouldResetDisplay) {
            this.currentInput = '';
            this.shouldResetDisplay = false;
        }
        
        // String manipulation: concatenation with validation
        if (this.currentInput === '0' && value !== '.') {
            this.currentInput = value;
        } else {
            // Prevent multiple decimal points in the same number
            if (value === '.' && this.currentInput.includes('.')) {
                const lastOperator = Math.max(
                    this.currentInput.lastIndexOf('+'),
                    this.currentInput.lastIndexOf('-'),
                    this.currentInput.lastIndexOf('*'),
                    this.currentInput.lastIndexOf('/'),
                    this.currentInput.lastIndexOf('(')
                );
                const currentNumber = this.currentInput.substring(lastOperator + 1);
                if (currentNumber.includes('.')) return;
            }
            
            this.currentInput += value;
        }
        
        this.updateDisplay();
        this.updateExpressionDisplay();
    }

    /**
     * Applies mathematical function using string processing
     * @param {string} functionName - Name of function to apply
     */
    applyFunction(functionName) {
        const currentValue = parseFloat(this.currentInput) || 0;
        let result;

        try {
            switch (functionName) {
                case 'sin':
                case 'cos':
                case 'tan':
                    result = this.angleMode === 'deg' 
                        ? Math[functionName](this.toRadians(currentValue))
                        : Math[functionName](currentValue);
                    break;
                
                case 'asin':
                case 'acos':
                case 'atan':
                    result = Math[functionName](currentValue);
                    if (this.angleMode === 'deg') {
                        result = this.toDegrees(result);
                    }
                    break;
                
                case 'sinh':
                case 'cosh':
                case 'tanh':
                    result = Math[functionName](currentValue);
                    break;
                
                case 'log10':
                    result = Math.log10(currentValue);
                    break;
                
                case 'ln':
                    result = Math.log(currentValue);
                    break;
                
                case 'exp':
                    result = Math.exp(currentValue);
                    break;
                
                case 'pow10':
                    result = Math.pow(10, currentValue);
                    break;
                
                case 'sqrt':
                    result = Math.sqrt(currentValue);
                    break;
                
                case 'cbrt':
                    result = Math.cbrt(currentValue);
                    break;
                
                case 'pow2':
                    result = Math.pow(currentValue, 2);
                    break;
                
                case 'pow3':
                    result = Math.pow(currentValue, 3);
                    break;
                
                case 'abs':
                    result = Math.abs(currentValue);
                    break;
                
                case 'floor':
                    result = Math.floor(currentValue);
                    break;
                
                case 'ceil':
                    result = Math.ceil(currentValue);
                    break;
                
                case 'round':
                    result = Math.round(currentValue);
                    break;
                
                case 'factorial':
                    result = this.factorial(currentValue);
                    break;
                
                case 'reciprocal':
                    result = 1 / currentValue;
                    break;
                
                case 'random':
                    result = Math.random();
                    break;
                
                case 'percent':
                    result = currentValue / 100;
                    break;
                
                case 'scientific':
                    // Toggle scientific notation
                    result = parseFloat(currentValue).toExponential();
                    this.currentInput = result.toString();
                    this.updateDisplay();
                    return;
                
                default:
                    result = currentValue;
            }

            this.currentInput = this.formatNumber(result);
            this.shouldResetDisplay = true;
            this.updateDisplay();
            this.addToHistory(`${functionName}(${currentValue}) = ${result}`);
            
        } catch (error) {
            this.showError('Math Error');
        }
    }

    /**
     * Performs calculation using string parsing and evaluation
     */
    calculate() {
        try {
            // String processing: prepare expression for evaluation
            let expression = this.currentInput.toString();
            
            // Validate expression using string methods
            if (!this.validateExpression(expression)) {
                throw new Error('Invalid Expression');
            }

            // Process the expression string
            const processedExpression = this.parseExpression(expression);
            
            // Store original expression for history
            this.addToHistory(`${expression} =`);
            
            // Evaluate the processed expression
            // Note: In production, use a proper expression parser instead of eval
            const result = Function('"use strict"; return (' + processedExpression + ')')();
            
            // Format and display result
            const formattedResult = this.formatNumber(result);
            this.currentInput = formattedResult;
            this.lastResult = result;
            this.shouldResetDisplay = true;
            
            this.updateDisplay();
            this.addToHistory(formattedResult);
            
        } catch (error) {
            this.showError('Error');
            console.error('Calculation error:', error);
        }
    }

    // ==================== MEMORY OPERATIONS ====================

    /**
     * Memory Clear - clears memory using string operations
     */
    memoryClear() {
        this.memory = 0;
        this.updateMemoryDisplay();
        this.showStatus('Memory Cleared');
    }

    /**
     * Memory Recall - recalls value from memory
     */
    memoryRecall() {
        this.currentInput = this.formatNumber(this.memory);
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.showStatus('Memory Recalled');
    }

    /**
     * Memory Add - adds current value to memory
     */
    memoryAdd() {
        const currentValue = parseFloat(this.currentInput) || 0;
        this.memory += currentValue;
        this.updateMemoryDisplay();
        this.showStatus(`Added ${currentValue} to Memory`);
    }

    /**
     * Memory Subtract - subtracts current value from memory
     */
    memorySubtract() {
        const currentValue = parseFloat(this.currentInput) || 0;
        this.memory -= currentValue;
        this.updateMemoryDisplay();
        this.showStatus(`Subtracted ${currentValue} from Memory`);
    }

    /**
     * Memory Store - stores current value in memory
     */
    memoryStore() {
        this.memory = parseFloat(this.currentInput) || 0;
        this.updateMemoryDisplay();
        this.showStatus(`Stored ${this.memory} in Memory`);
    }

    // ==================== DISPLAY UPDATES ====================

    /**
     * Updates main display using string formatting
     */
    updateDisplay() {
        this.display.value = this.currentInput;
        this.display.classList.remove('error');
    }

    /**
     * Updates expression display with current expression
     */
    updateExpressionDisplay() {
        this.expressionDisplay.textContent = this.currentInput;
    }

    /**
     * Updates memory display using string formatting
     */
    updateMemoryDisplay() {
        this.memoryDisplay.textContent = `M: ${this.formatNumber(this.memory)}`;
    }

    /**
     * Updates angle mode display
     */
    updateAngleModeDisplay() {
        document.getElementById('angleMode').textContent = `Angle Mode: ${this.angleMode.toUpperCase()}`;
    }

    /**
     * Adds entry to calculation history using string manipulation
     * @param {string} entry - History entry to add
     */
    addToHistory(entry) {
        const currentHistory = this.historyDisplay.textContent;
        const newHistory = currentHistory ? `${currentHistory}\n${entry}` : entry;
        
        // Keep only last 5 history entries using string methods
        const historyLines = newHistory.split('\n');
        if (historyLines.length > 5) {
            this.historyDisplay.textContent = historyLines.slice(-5).join('\n');
        } else {
            this.historyDisplay.textContent = newHistory;
        }
        
        // Scroll to bottom
        this.historyDisplay.scrollTop = this.historyDisplay.scrollHeight;
    }

    /**
     * Shows error message with string formatting
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.currentInput = message;
        this.display.classList.add('error');
        this.updateDisplay();
        this.shouldResetDisplay = true;
        
        // Clear error after 2 seconds
        setTimeout(() => {
            if (this.currentInput === message) {
                this.currentInput = '0';
                this.updateDisplay();
            }
        }, 2000);
    }

    /**
     * Shows status message using string operations
     * @param {string} message - Status message to show
     */
    showStatus(message) {
        const statusElement = document.getElementById('errorStatus');
        statusElement.textContent = message;
        statusElement.style.color = '#48bb78';
        
        // Clear status after 2 seconds
        setTimeout(() => {
            statusElement.textContent = '';
        }, 2000);
    }

    // ==================== UTILITY FUNCTIONS ====================

    /**
     * Clears all calculator data using string reset
     */
    clearAll() {
        this.currentInput = '0';
        this.expression = '';
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.updateExpressionDisplay();
        this.historyDisplay.textContent = '';
        this.showStatus('Calculator Cleared');
    }

    /**
     * Clears current entry using string manipulation
     */
    clearEntry() {
        this.currentInput = '0';
        this.updateDisplay();
    }

    /**
     * Deletes last character using string slicing
     */
    deleteLast() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
        this.updateExpressionDisplay();
    }

    /**
     * Toggles sign of current number using string manipulation
     */
    toggleSign() {
        if (this.currentInput !== '0') {
            if (this.currentInput.startsWith('-')) {
                this.currentInput = this.currentInput.substring(1);
            } else {
                this.currentInput = '-' + this.currentInput;
            }
            this.updateDisplay();
        }
    }

    /**
     * Sets angle mode using string comparison
     * @param {string} mode - Angle mode (deg, rad, grad)
     */
    setAngleMode(mode) {
        this.angleMode = mode.toLowerCase();
        this.updateAngleModeDisplay();
        
        // Update mode button appearances using string matching
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === mode) {
                btn.classList.add('active');
            }
        });
        
        this.showStatus(`Angle mode set to ${mode.toUpperCase()}`);
    }

    // ==================== EVENT LISTENERS ====================

    /**
     * Initializes all event listeners with string-based event handling
     */
    initializeEventListeners() {
        // Button click events using string-based data attributes
        document.addEventListener('click', (event) => {
            const button = event.target.closest('.btn');
            if (!button) return;

            // Add button press animation
            button.classList.add('btn-pressed');
            setTimeout(() => button.classList.remove('btn-pressed'), 100);

            // Handle different button types using string attribute checking
            if (button.dataset.value) {
                this.appendToDisplay(button.dataset.value);
            } else if (button.dataset.function) {
                this.applyFunction(button.dataset.function);
            } else if (button.dataset.action) {
                this.handleAction(button.dataset.action);
            }
        });

        // Mode button events
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setAngleMode(btn.dataset.mode);
            });
        });

        // Keyboard support using string key matching
        document.addEventListener('keydown', (event) => {
            this.handleKeyboard(event);
        });

        // Prevent default context menu on calculator
        document.querySelector('.calculator').addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }

    /**
     * Handles button actions using string matching
     * @param {string} action - Action to perform
     */
    handleAction(action) {
        switch (action) {
            case 'equals':
                this.calculate();
                break;
            case 'ac':
                this.clearAll();
                break;
            case 'c':
                this.clearEntry();
                break;
            case 'del':
                this.deleteLast();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'mc':
                this.memoryClear();
                break;
            case 'mr':
                this.memoryRecall();
                break;
            case 'm+':
                this.memoryAdd();
                break;
            case 'm-':
                this.memorySubtract();
                break;
            case 'ms':
                this.memoryStore();
                break;
            default:
                console.warn(`Unknown action: ${action}`);
        }
    }

    /**
     * Handles keyboard input using string key identification
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboard(event) {
        const key = event.key;
        
        // Prevent default for handled keys
        if ('0123456789+-*/.()='.includes(key) || 
            ['Enter', 'Escape', 'Backspace', 'Delete'].includes(key)) {
            event.preventDefault();
        }

        // Handle numeric and operator keys using string matching
        if (/^[0-9]$/.test(key)) {
            this.appendToDisplay(key);
        } else if (key === '.') {
            this.appendToDisplay('.');
        } else if ('+-*/'.includes(key)) {
            this.appendToDisplay(key);
        } else if (key === '(' || key === ')') {
            this.appendToDisplay(key);
        } else if (key === 'Enter' || key === '=') {
            this.calculate();
        } else if (key === 'Escape') {
            this.clearAll();
        } else if (key === 'Backspace' || key === 'Delete') {
            this.deleteLast();
        }

        // Handle special function keys using string comparison
        if (event.ctrlKey) {
            switch (key.toLowerCase()) {
                case 'c':
                    this.clearAll();
                    break;
                case 'm':
                    this.memoryStore();
                    break;
                case 'r':
                    this.memoryRecall();
                    break;
            }
        }
    }
}

// ==================== INITIALIZATION ====================

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new ScientificCalculator();
    
    // Make calculator globally accessible for debugging
    window.calculator = calculator;
    
    console.log('Advanced Scientific Calculator initialized successfully!');
    console.log('String functions implemented for all mathematical operations.');
});