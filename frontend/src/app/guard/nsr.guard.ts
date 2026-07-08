import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router,RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthenticationService } from "../services/authentication.service";
import { CookieService } from 'ngx-cookie-service';
@Injectable({
  providedIn: 'root'
})
export class NsrGuard implements CanActivate {
   userData: any;
   returnUrl:any = '/login';
    historyData =
  {
    action: '',
    comment: '',
    formType: '',
    user_action:'',
  }
  nsrIndenterUser:any=[
    'ind-wb',
    'ind-tn',
    'ind-hp',
    'ind-jk',
    'ind-nsc'
  ]
    constructor(
      private router: Router,
      private authenticationService: AuthenticationService,
      private cookieService:CookieService
    ) { 
      this.userData = JSON.parse(localStorage.getItem('BHTCurrentUser'));
    }
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      if (this.userData && this.userData?.user_type=='IN' 
        && this.nsrIndenterUser?.includes(this.userData?.unm) 
        || this.userData?.user_type=='SCA'){
        return true;
      }
      this.router.navigate(['web-login']);
      return false;
  }

}
