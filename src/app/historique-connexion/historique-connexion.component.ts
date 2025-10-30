import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import Keycloak, { KeycloakProfile } from 'keycloak-js';
import { KEYCLOAK_EVENT_SIGNAL, KeycloakEventType, typeEventArgs, ReadyArgs } from 'keycloak-angular';
import { HttpClient } from '@angular/common/http';
import { effect } from '@angular/core';

@Component({
  selector: 'app-historique-connexion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historique-connexion.component.html',
  styleUrls: ['./historique-connexion.component.css']
})
export class HistoriqueConnexionComponent {
  historique: any[] = [];
  loading = false;
  error: string | null = null;
  authenticated = false;
  keycloakStatus?: string;
  profile?: KeycloakProfile;

  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly http = inject(HttpClient);

  constructor() {
    // ✅ L'effet Keycloak est exécuté dans le constructeur (context d'injection)
    effect(() => {
      const keycloakEvent = this.keycloakSignal();
      this.keycloakStatus = keycloakEvent.type;

      if (keycloakEvent.type === KeycloakEventType.Ready) {
        this.authenticated = typeEventArgs<ReadyArgs>(keycloakEvent.args);
        if (this.authenticated) {
          this.fetchHistorique();
        }
      }

      if (keycloakEvent.type === KeycloakEventType.AuthLogout) {
        this.authenticated = false;
        this.historique = [];
      }
    });
  }

  fetchHistorique() {
    if (!this.keycloak.token) {
      this.error = 'Utilisateur non authentifié';
      return;
    }

    this.loading = true;
    const headers = { Authorization: `Bearer ${this.keycloak.token}` };
    const url = 'http://localhost:8090/auth/api/login-history/me';

    this.http.get<any[]>(url, { headers }).subscribe({
      next: (data) => {
        this.historique = data.map(h => ({ ...h, loginTime: new Date(h.loginTime) }));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Erreur lors du chargement de l’historique';
        this.loading = false;
      }
    });
  }
}
