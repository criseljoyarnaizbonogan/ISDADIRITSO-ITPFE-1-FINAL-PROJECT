// src/js/views/MessageView.js
// A status box (success, error or info message). One instance per message area.
import View from './View.js';

export default class MessageView extends View {
  _generateMarkup() {
    return ''; // messages are shown with renderMessage() / renderError() from View
  }
}
