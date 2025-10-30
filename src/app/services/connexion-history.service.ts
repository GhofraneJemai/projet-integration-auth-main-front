import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class ConnexionHistoryService {
  private baseUrl = 'http://localhost:8090/api/login-history';

  constructor(private http: HttpClient, private keycloakService: KeycloakService) {}

  getHistorique(): Observable<any[]> {
    const token = this.keycloakService.getToken(); // token actuel

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    return this.http.get<any[]>(`${this.baseUrl}/me`, { headers });
  }

  logConnexion(): Observable<any> {
    const token = this.keycloakService.getToken();
    const userAgent = navigator.userAgent;

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': userAgent
    });

    return this.http.post(`${this.baseUrl}`, {}, { headers });
  }
}
