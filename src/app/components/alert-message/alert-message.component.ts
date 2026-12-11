import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';

/**
 * Composant enfant réutilisable affichant un message (erreur, succès, info).
 *  - @Input  : le parent transmet le message et son type
 *  - @Output : l'enfant notifie le parent quand l'utilisateur ferme le message
 */
@Component({
  selector: 'app-alert-message',
  standalone: true,
  imports: [NgClass],
  templateUrl: './alert-message.component.html'
})
export class AlertMessageComponent {
  @Input() message = '';
  @Input() type: 'erreur' | 'succes' | 'info' = 'info';
  @Output() fermer = new EventEmitter<void>();

  onFermer(): void {
    this.fermer.emit();
  }
}
