// src/js/views/ResultCountView.js
// "5 of 11 listings" above the catalog grid.
import View from './View.js';

class ResultCountView extends View {
  _generateMarkup() {
    const { shown, total } = this._data;
    return `${shown} of ${total} listings`;
  }
}

export default new ResultCountView('#result-count');
