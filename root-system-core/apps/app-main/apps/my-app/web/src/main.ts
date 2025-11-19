import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'; // TODO: Check if this import is used
import { AppModule } from './app/app.module'; // TODO: Check if this import is used
// TODO: Check if this import is used
platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch(err => console.error(err));
