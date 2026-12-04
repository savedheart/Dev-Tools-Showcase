import { ItemService } from './services/ItemService.js';
import { FormView } from './views/FormView.js';

new FormView(document.querySelector('#suggestion-form'), new ItemService());