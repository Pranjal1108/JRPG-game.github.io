export class CombatLog {
  constructor() {
    this.logElement = null;
  }

  /**
   * Initializes the CombatLog with its target DOM element.
   * @param {HTMLElement} element 
   */
  init(element) {
    this.logElement = element;
    this.clear();
  }

  /**
   * Appends a log entry to the combat log screen.
   * @param {string} text - Message text
   * @param {string} type - 'damage' | 'heal' | 'death' | 'turn' | 'system' | 'mp'
   */
  log(text, type = 'system') {
    if (!this.logElement) return;

    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    
    // Add timestamp or prefix for styling
    const prefix = document.createElement('span');
    prefix.className = 'log-prefix';
    
    if (type === 'turn') {
      prefix.textContent = '► ';
    } else if (type === 'death') {
      prefix.textContent = '💀 ';
    } else {
      prefix.textContent = '• ';
    }
    
    entry.appendChild(prefix);
    
    const messageSpan = document.createElement('span');
    messageSpan.className = 'log-message';
    messageSpan.textContent = text;
    entry.appendChild(messageSpan);
    
    this.logElement.appendChild(entry);
    
    // Scroll to bottom
    this.logElement.scrollTop = this.logElement.scrollHeight;
  }

  /**
   * Clears the log feed.
   */
  clear() {
    if (this.logElement) {
      this.logElement.innerHTML = '';
      this.log('The Battle Begins!', 'system');
    }
  }
}

export const combatLog = new CombatLog();
