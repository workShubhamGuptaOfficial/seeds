import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, ValidatorFn, AbstractControl, Validators } from '@angular/forms';

import Swal from 'sweetalert2';

import { Router } from '@angular/router';
import { SeedServiceService } from 'src/app/services/seed-service.service';
import { MasterService } from 'src/app/services/master/master.service';
import { ConfirmAccountNumberValidator } from 'src/app/_helpers/utility';

@Component({
  selector: 'app-check-message-and-otp',
  templateUrl: './check-message-and-otp.component.html',
  styleUrls: ['./check-message-and-otp.component.css']
})
export class CheckMessageAndOtpComponent implements OnInit {
  ngForm!: FormGroup;
  checkEmailError: string;
  repassword;
  newpassword;
  password;
  submitted = false;
  passwordShowToggle = false;

  user = {
    newpassword: '',
    repassword: ''
  };
  @ViewChild('form', { static: true }) ngForms: NgForm;
  newPassword: any;
  newRePassword: any;
  conFirmPasswordError: string;
  passwordnewShowToggle = false;
  passwordreenterShowToggle: boolean;
  userId: any;
  is_change_password: any;


  constructor(private fb: FormBuilder,
    private seedService: SeedServiceService,
    private route: Router,
    private masterService: MasterService) { this.createEnrollForm() }

  createEnrollForm() {
    this.ngForm = this.fb.group({
      mnumber: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    const localData = localStorage.getItem('BHTCurrentUser');
    const data = JSON.parse(localData);

  }
  checkMessage(isCheck: boolean) {
    this.submitted = true;

    const route = isCheck === true ? "check-message" : "check-otp";

    const mobile_number = this.ngForm.controls['mnumber'].value || '';

    const baseParam = {
      mnumber: mobile_number
    };

    this.masterService.postRequestCreator(route, null, baseParam).subscribe(data => {
      if (data.Response.status_code === 201) {

        Swal.fire({
          title: `<p style="font-size:25px;">${isCheck === true ? 'Message Send Successfully' : 'Otp Send Successfully'}.</p>`,
          icon: 'success',
          confirmButtonText:
            'OK',
          confirmButtonColor: '#E97E15'
        }).then(x => {

          this.ngForm.controls['mnumber'].reset('');


          // this.allDistrictData = []
        })
      } else {
        Swal.fire({
          title: '<p style="font-size:25px;">An Error Occured.</p>',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#E97E15'
        })
      }
    })
  }
}
