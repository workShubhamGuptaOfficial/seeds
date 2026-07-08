import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { debounceTime } from 'rxjs';
import { SeedDivisionService } from 'src/app/services/seed-division/seed-division.service';
import { SeedRollingPlanningService } from 'src/app/services/seed-rolling-plan/seed-rolling-planning.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'app-rejected-variety-data',
  templateUrl: './rejected-variety-data.component.html',
  styleUrls: ['./rejected-variety-data.component.css']
})
export class RejectedVarietyDataComponent implements OnInit {
  "data": any = [
    {
      "year": 2027,
      "year_range": "2026-27",
      "season": [
        {
          "season": "K",
          "season_name": "Kharif",
          "crop_data": [
            {
              "crop_code": "A0207",
              "crop_name": "MAIZE (MAKKA)",
              "variety_data": [
                {
                  "variety_name": "(KDM - 438) Shalimar Maize Composite -4",
                  "variety_code": "A0207472",
                  "bspc_data": [
                    {
                      "user_id": 9562,
                      "indenter_name": "KASHMIR",
                      "indent_qty": 3,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "ADV 759 (ADV 1390064) (Hybrid)",
                  "variety_code": "A0207753",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.01,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Bajaura Makka (L 201 Composite)",
                  "variety_code": "A0207269",
                  "bspc_data": [
                    {
                      "user_id": 5265,
                      "indenter_name": "HIMACHAL PRADESH",
                      "indent_qty": 0.35,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "BH-1620 (DHM-113)",
                  "variety_code": "A0207392",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.3,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "BH-40625 (DHM-117)",
                  "variety_code": "A0207391",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.05,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Birsa Babycorn-1 (BVM-2)",
                  "variety_code": "A020717309",
                  "bspc_data": [
                    {
                      "user_id": 5262,
                      "indenter_name": "JHARKHAND",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "COH (M) 11 (CMH 12-686)",
                  "variety_code": "A0207862",
                  "bspc_data": [
                    {
                      "user_id": 5257,
                      "indenter_name": "TAMIL NADU",
                      "indent_qty": 0.36,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "COH (M) 12 (CMH 15-005)",
                  "variety_code": "A020718150",
                  "bspc_data": [
                    {
                      "user_id": 5257,
                      "indenter_name": "TAMIL NADU",
                      "indent_qty": 0.09,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "CP.838",
                  "variety_code": "A0207780",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.12,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DHM 121 (BH 41009)",
                  "variety_code": "A0207486",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DHM 206 ((Telangana MAKKA-3) (BH 417206) (Hybrid)",
                  "variety_code": "A020718019",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 1.2000000000000002,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 1.9,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5279,
                      "indenter_name": "HIL (Central Agency)",
                      "indent_qty": 0.8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5281,
                      "indenter_name": "TELANGANA",
                      "indent_qty": 0.45,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DHM 211 (Telangana Makka-5) (BH-417193)",
                  "variety_code": "A020718113",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.4,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DHM 213 (Telangana Makka-6) (BH-417144)",
                  "variety_code": "A020718114",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.4,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DHM 218 (Telangana Makka-7) (BH-417189)",
                  "variety_code": "A020718115",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.4,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DKC-9126 (MCH 46)",
                  "variety_code": "A020718097",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.09,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DKC9215 (IU8636) (Hybrid)",
                  "variety_code": "A020718015",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.03,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "DMRH-1308 (Rabi - Irrigated condition)",
                  "variety_code": "A0207809",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 7910,
                      "indenter_name": "BBSSL (Central)",
                      "indent_qty": 249.98000000000002,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "GH-150125 (Dharma) (CAH-152SE)(Hybrid)",
                  "variety_code": "A020717857",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Gujarat Anand Sweet Corn Hybrid 11 (GASCH 11: Madh",
                  "variety_code": "A020717984",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.02,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Gujarat Anand White Maize Hybrid-2 (GAWMH-2)",
                  "variety_code": "A0207749",
                  "bspc_data": [
                    {
                      "user_id": 5250,
                      "indenter_name": "GUJARAT",
                      "indent_qty": 0.36,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.02,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Gujarat Dantiwada Yellow Maize Hybrid 101 (Hybrid)",
                  "variety_code": "A020718036",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.06,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Gujarat Makai-6",
                  "variety_code": "A0207165",
                  "bspc_data": [
                    {
                      "user_id": 5250,
                      "indenter_name": "GUJARAT",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "HQPM-7",
                  "variety_code": "A0207267",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.07,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH-230 (IMHSB 20R-6)",
                  "variety_code": "A020718045",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH-231 (IMHSB 20K-10)",
                  "variety_code": "A020718046",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.25,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH 224",
                  "variety_code": "A020717748",
                  "bspc_data": [
                    {
                      "user_id": 5254,
                      "indenter_name": "ODISHA",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH 227 (IMHSB 19R-2) (Hybrid)",
                  "variety_code": "A020718008",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH 228 (IMHSB 19R-10)",
                  "variety_code": "A020718014",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH 229 (DMRH-1410)",
                  "variety_code": "A020718061",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 11,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IMH 234",
                  "variety_code": "A020718135",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.7,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "IQMH 203 (LQMH-1705) (IIMRQPMH-1705)",
                  "variety_code": "A0207796",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.32,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.25,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "J-1006 (FODDER)",
                  "variety_code": "A0207097",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.5,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Jawahar Maize- 1014 (HMM 1014)",
                  "variety_code": "A0207861",
                  "bspc_data": [
                    {
                      "user_id": 5249,
                      "indenter_name": "MADHYA PRADESH",
                      "indent_qty": 35,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.5,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "JC 12",
                  "variety_code": "A0207700",
                  "bspc_data": [
                    {
                      "user_id": 5244,
                      "indenter_name": "PUNJAB",
                      "indent_qty": 0.2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "JC 4",
                  "variety_code": "A0207699",
                  "bspc_data": [
                    {
                      "user_id": 5244,
                      "indenter_name": "PUNJAB",
                      "indent_qty": 0.2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "KANCHAN",
                  "variety_code": "A0207065",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.3,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "MAH 14-138",
                  "variety_code": "A020718042",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "MAH 14-5",
                  "variety_code": "A0207681",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "MAHb15-84",
                  "variety_code": "A020718081",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Maize VGIH (M) 2 (VaMH-12013)",
                  "variety_code": "A020718066",
                  "bspc_data": [
                    {
                      "user_id": 5257,
                      "indenter_name": "TAMIL NADU",
                      "indent_qty": 0.09,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "NK-7660 (SYN-207660)",
                  "variety_code": "A020718083",
                  "bspc_data": [
                    {
                      "user_id": 5249,
                      "indenter_name": "MADHYA PRADESH",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "NUZI 260 (Sweet Corn)",
                  "variety_code": "A0207799",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.12,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "OMH 14-27 (Kalinga Raj)",
                  "variety_code": "A020717986",
                  "bspc_data": [
                    {
                      "user_id": 5254,
                      "indenter_name": "ODISHA",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "PAC 740",
                  "variety_code": "A0207388",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.12,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "PDKV Aarambha (BMH 18- 2",
                  "variety_code": "A020718056",
                  "bspc_data": [
                    {
                      "user_id": 5251,
                      "indenter_name": "MAHARASHTRA",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "PHM-12 (JPMH 4)",
                  "variety_code": "A0207704",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 3,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Phule Champion (QMH- 1819)",
                  "variety_code": "A020718060",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 3,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pratap (Hybrid)-6 (EH- 2936) (Hybrid)",
                  "variety_code": "A020718016",
                  "bspc_data": [
                    {
                      "user_id": 5248,
                      "indenter_name": "RAJASTHAN",
                      "indent_qty": 8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.25,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Bio fortified Maize Hybrid – 4 (APH-4)",
                  "variety_code": "A020718051",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Biofortified Maize Hybrid-5 (APTQH-5)",
                  "variety_code": "A020718052",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 0,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Biofortified Maize Hybrid-6 (APTQH-1)",
                  "variety_code": "A020718092",
                  "bspc_data": [
                    {
                      "user_id": 5248,
                      "indenter_name": "RAJASTHAN",
                      "indent_qty": 6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Biofortified Maize Hybrid-7 (ALPQH-1)",
                  "variety_code": "A020718093",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5248,
                      "indenter_name": "RAJASTHAN",
                      "indent_qty": 4,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Biofortified Maize Hybrid-8 (ALQH-9)",
                  "variety_code": "A020718091",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5248,
                      "indenter_name": "RAJASTHAN",
                      "indent_qty": 6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa HM4 Male Sterile Baby Corn (Shishu)",
                  "variety_code": "A020717305",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa HQPM-1 Improved",
                  "variety_code": "A020717301",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.6,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa HQPM-5 Improved (APQH5)",
                  "variety_code": "A0207738",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Jawahar Hybrid Maize-2 (AH-4271) (Hybrid)",
                  "variety_code": "A020718031",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Male Sterile Baby Corn Hybrid-3 (ABHS-27)",
                  "variety_code": "A020718090",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.03,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Popcorn Hybrid – 1 (APCH- 2)",
                  "variety_code": "A020718049",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Pusa Super Sweet Corn-3 (APSKH - 1)",
                  "variety_code": "A020718088",
                  "bspc_data": [
                    {
                      "user_id": 5242,
                      "indenter_name": "NSC (Central Agency)",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.03,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "QPMH 6 (EDV of PMH 6) (Hybrid)",
                  "variety_code": "A020718020",
                  "bspc_data": [
                    {
                      "user_id": 5285,
                      "indenter_name": "KVSSL (Central Agency)",
                      "indent_qty": 1.25,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Rajendra Hybrid Makka-4 (DMRH 1308)",
                  "variety_code": "A0207793",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 5,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    },
                    {
                      "user_id": 5264,
                      "indenter_name": "NDDB (Central Agency)",
                      "indent_qty": 0.48,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "RCRMH-2",
                  "variety_code": "A0207822",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.6000000000000001,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "RCRMH-4",
                  "variety_code": "A020717328",
                  "bspc_data": [
                    {
                      "user_id": 5255,
                      "indenter_name": "KARNATAKA",
                      "indent_qty": 0.8,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Saktiman-5 (MHQPM 09-08)",
                  "variety_code": "A0207639",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.09,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Shalimar Maize Composite- 5 (PS-98)",
                  "variety_code": "A0207471",
                  "bspc_data": [
                    {
                      "user_id": 9562,
                      "indenter_name": "KASHMIR",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Shalimar Maize Composite- 6 (KDM-322)",
                  "variety_code": "A0207853",
                  "bspc_data": [
                    {
                      "user_id": 9562,
                      "indenter_name": "KASHMIR",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Shalimar Maize Composite-7 (KDM-72)",
                  "variety_code": "A0207858",
                  "bspc_data": [
                    {
                      "user_id": 9562,
                      "indenter_name": "KASHMIR",
                      "indent_qty": 2,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Shalimar Maize Composite-8",
                  "variety_code": "A020717753",
                  "bspc_data": [
                    {
                      "user_id": 9562,
                      "indenter_name": "KASHMIR",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "UDAY (DMR-248) Mahabeej-1114",
                  "variety_code": "A0207637",
                  "bspc_data": [
                    {
                      "user_id": 5251,
                      "indenter_name": "MAHARASHTRA",
                      "indent_qty": 3.5,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Vivek QPM 9 (FQH 4567)",
                  "variety_code": "A0207271",
                  "bspc_data": [
                    {
                      "user_id": 5263,
                      "indenter_name": "NSAI (Central Agency)",
                      "indent_qty": 0.1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                },
                {
                  "variety_name": "Vivek Sankul Makka 35 (VL 113)",
                  "variety_code": "A0207385",
                  "bspc_data": [
                    {
                      "user_id": 5247,
                      "indenter_name": "UTTARAKHAND",
                      "indent_qty": 1,
                      "assign_willingness": "Yes",
                      "production_willingness": "No",
                      "nucleus_seed_to_use": null,
                      "breeder_seed_to_use": null,
                      "reason": null,
                      "bspc_name": null,
                      "target_qty": null,
                      "status": "Pending at BSPC",
                      "reason_for_delay": null
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ];
  tableData: any;
  ngForm: any;
  inventoryYearData: any;
  seasonList: any;
  cropGroupDropdownList: any;
  cropDropdownList: any[];
  dropdownSettingsYear: IDropdownSettings = {};
  dropdownSettingsSeason: IDropdownSettings = {};
  dropdownSettingsCropList: IDropdownSettings = {};
  dropdownSettingsCropGroupList: IDropdownSettings = {};
  isSearch: boolean = false;
  constructor(
    private _servive: SeedDivisionService,
    private fb: FormBuilder,
    private srpServiceService: SeedRollingPlanningService,
  ) {
    this.dropdownSettingsYear = {
      idField: 'year',
      textField: 'year_range',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsSeason = {
      idField: 'season',
      textField: 'season_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.dropdownSettingsCropList = {
      idField: 'crop_code',
      textField: 'crop_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };
    this.dropdownSettingsCropGroupList = {
      idField: 'group_code',
      textField: 'group_name',
      enableCheckAll: true,
      allowSearchFilter: true,
      limitSelection: -1,
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
    };

    this.ngForm = this.fb.group({
      year_of_indent: ['', Validators.required],
      season: ['', Validators.required],
      crop_name: [''],
      group_code: ['']
    });
    this.ngForm.get('year_of_indent')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const year = this.ngForm.get('year_of_indent')?.value;
        this.getAllSeason(year);
      });

    this.ngForm.get('season')?.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const season = this.ngForm.get('season')?.value;
        const year = this.ngForm.get('year_of_indent')?.value;
        // this.getAllGroup(year);
        this.getAllCropBySeasonAndYear(season, year);
      });
  }
  get isClearDisabled(): boolean {
    const { season, year_of_indent } = this.ngForm.value;
    return !(
      this.hasValue(season) ||
      this.hasValue(year_of_indent)
      // this.hasValue(crop_name)
    );
  }
  private hasValue(value: any): boolean {
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  }
  ngOnInit(): void {
    this.getData();
    this.getAllYear();

  }

  clear() {
    this.ngForm.reset();
    const season = this.ngForm.get('season')?.value;
    const year = this.ngForm.get('year_of_indent')?.value;
    const crop = this.ngForm.get('crop_name')?.value;
    this.isSearch = false;
    // this.getDataByYearSeasonAndCrop(season, year, crop);
  }

  myFunction() {
    document.getElementById("myDropdown").classList.toggle("show");
  }

  getAllYear() {
    this._servive.postRequestCreator('get-availability-year-data').subscribe({
      next: ((res: any) => {
        this.inventoryYearData = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllSeason(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : []
    }
    this.ngForm.get('season')?.reset();
    this.ngForm.get('crop_name')?.reset();
    this._servive.postRequestCreator('get-availability-season-data', payload, null).subscribe({
      next: (res => {
        this.seasonList = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllGroup(year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : [],
      season: this.ngForm.get('season')?.value ? this.ngForm.get('season')?.value.map((item: any) => item.season) : []
    }
    console.log()
    this.srpServiceService.postRequestCreator('get-crop-by-crop-group', null, payload).subscribe({
      next: (res => {
        this.cropGroupDropdownList = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })
  }

  getAllCropBySeasonAndYear(season: any, year: any) {
    const payload = {
      year: year ? year.map((item: any) => item.year) : [],
      season: this.ngForm.get('season').value ? this.ngForm.get('season').value.map((item: any) => item.season) : [],
    }
    this.ngForm.get('crop_name')?.reset();
    this.cropDropdownList = [];
    this._servive.postRequestCreator('get-availability-crop-data', payload, null).subscribe({
      next: (res => {
        console.log('res=======', res)
        this.cropDropdownList = res.EncryptedResponse.data;
      }),
      error: (err => {
        console.log(err)
      })
    })

  }

  onSearch() {
    if ((!this.ngForm.controls["year_of_indent"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Something.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    if ((!this.ngForm.controls["season"].value)) {
      Swal.fire({
        title: '<p style="font-size:25px;">Please Select Season.</p>',
        icon: 'error',
        confirmButtonText:
          'OK',
        confirmButtonColor: '#E97E15'
      })
      return;
    }
    else {
      this.isSearch = true;
      this.getData();
    }
  }
  getData() {

    let route = "get-rejected-variety-report-data"
    this._servive.postRequestCreator(route, {
      season: this.ngForm.get('season').value ? this.ngForm.get('season').value.map((item: any) => item.season) : [],
      year: this.ngForm.get('year_of_indent').value ? this.ngForm.get('year_of_indent').value.map((item: any) => item.year) : [],
      crop: this.ngForm.get('crop_name').value ? this.ngForm.get('crop_name').value.map((item: any) => item.crop_code) : [],
      // group_code: this.ngForm.get('group_code').value ? this.ngForm.get('group_code').value.map((item: any) => item.group_code) : []
    }, null).subscribe(res => {
      console.log("response====", res)
      if (res.EncryptedResponse.status_code === 200) {
        this.tableData = res.EncryptedResponse.data || []
      }
    })
  }


  exportexcelOld(): void {

    const table = document.getElementById('exportTable');

    if (!table) {
      console.error('Table not found');
      return;
    }

    // ================= TABLE TO SHEET =================

    const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(table);

    // ================= SHIFT EXISTING DATA =================

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');

    for (let R = range.e.r; R >= 0; --R) {

      for (let C = range.e.c; C >= 0; --C) {

        const oldCell = XLSX.utils.encode_cell({ r: R, c: C });

        if (ws[oldCell]) {

          const newCell = XLSX.utils.encode_cell({
            r: R + 3,
            c: C
          });

          ws[newCell] = ws[oldCell];

          delete ws[oldCell];
        }
      }
    }

    range.e.r += 3;

    ws['!ref'] = XLSX.utils.encode_range(range);

    // ================= TITLE =================

    ws['A1'] = {
      t: 's',
      v: 'SEED ROLLING PLANNING REPORT',
      s: {
        font: {
          bold: true,
          sz: 18,
          color: { rgb: 'FFFFFF' }
        },
        fill: {
          fgColor: { rgb: '8B3F1F' }
        },
        alignment: {
          horizontal: 'center',
          vertical: 'center'
        }
      }
    };

    // ================= DATE =================

    ws['A2'] = {
      t: 's',
      v: `Generated Date : ${new Date().toLocaleString()}`,
      s: {
        font: {
          bold: true,
          sz: 12
        }
      }
    };

    // ================= MERGE TITLE =================

    ws['!merges'] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: 15 }
      }
    ];

    // ================= HEADER STYLE =================

    const headerRow = 3;

    for (let C = 0; C <= range.e.c; ++C) {

      const cellAddress = XLSX.utils.encode_cell({
        r: headerRow,
        c: C
      });

      if (ws[cellAddress]) {

        ws[cellAddress].s = {

          font: {
            bold: true,
            color: { rgb: 'FFFFFF' }
          },

          fill: {
            fgColor: { rgb: '8B3F1F' }
          },

          alignment: {
            horizontal: 'center',
            vertical: 'center',
            wrapText: true
          },

          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          }
        };
      }
    }

    // ================= COLUMN WIDTH =================

    ws['!cols'] = [
      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
      { wch: 15 },
      { wch: 35 },
      { wch: 18 },
      { wch: 30 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 }
    ];

    // ================= WORKBOOK =================

    const wb: XLSX.WorkBook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      'Seed_Report'
    );

    // ================= DOWNLOAD =================

    XLSX.writeFile(
      wb,
      `Seed_Report_${Date.now()}.xlsx`
    );
  }

  exportexcel(): void {

    const table = document.getElementById('exportTable');

    if (!table) {
      console.error('Table not found');
      return;
    }

    // ================= TABLE TO SHEET =================

    const ws: XLSX.WorkSheet =
      XLSX.utils.table_to_sheet(table);

    // ================= SHIFT TABLE =================

    const range = XLSX.utils.decode_range(
      ws['!ref'] || 'A1'
    );

    for (let R = range.e.r; R >= 0; --R) {

      for (let C = range.e.c; C >= 0; --C) {

        const oldCell = XLSX.utils.encode_cell({
          r: R,
          c: C
        });

        if (ws[oldCell]) {

          const newCell = XLSX.utils.encode_cell({
            r: R + 3,
            c: C
          });

          ws[newCell] = ws[oldCell];

          delete ws[oldCell];
        }
      }
    }

    range.e.r += 3;

    ws['!ref'] = XLSX.utils.encode_range(range);

    // ================= TITLE =================

    ws['A1'] = {
      t: 's',
      v: 'Rejected Variety Status',
      s: {
        font: {
          bold: true,
          sz: 18,
          color: { rgb: 'FFFFFF' }
        },
        fill: {
          fgColor: { rgb: '8B3F1F' }
        },
        alignment: {
          horizontal: 'center',
          vertical: 'center'
        }
      }
    };

    // ================= DATE =================

    ws['A2'] = {
      t: 's',
      v: `Generated Date : ${new Date().toLocaleString()}`,
      s: {
        font: {
          bold: true,
          sz: 12
        }
      }
    };

    // ================= MERGE TITLE =================

    ws['!merges'] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: 15 }
      }
    ];

    // ================= HEADER STYLE =================

    const headerRow = 3;

    for (let C = 0; C <= range.e.c; ++C) {

      const cellAddress = XLSX.utils.encode_cell({
        r: headerRow,
        c: C
      });

      if (ws[cellAddress]) {

        ws[cellAddress].s = {

          font: {
            bold: true,
            color: { rgb: 'FFFFFF' }
          },

          fill: {
            fgColor: { rgb: '8B3F1F' }
          },

          alignment: {
            horizontal: 'center',
            vertical: 'center',
            wrapText: true
          },

          border: {
            top: {
              style: 'thin',
              color: { rgb: '000000' }
            },
            bottom: {
              style: 'thin',
              color: { rgb: '000000' }
            },
            left: {
              style: 'thin',
              color: { rgb: '000000' }
            },
            right: {
              style: 'thin',
              color: { rgb: '000000' }
            }
          }
        };
      }
    }

    // ================= FULL TABLE BORDER =================

    const fullRange = XLSX.utils.decode_range(
      ws['!ref'] || 'A1'
    );

    for (let R = 0; R <= fullRange.e.r; ++R) {

      for (let C = 0; C <= fullRange.e.c; ++C) {

        const cellAddress = XLSX.utils.encode_cell({
          r: R,
          c: C
        });

        if (!ws[cellAddress]) continue;

        if (!ws[cellAddress].s) {
          ws[cellAddress].s = {};
        }

        ws[cellAddress].s.border = {

          top: {
            style: 'thin',
            color: { rgb: '000000' }
          },

          bottom: {
            style: 'thin',
            color: { rgb: '000000' }
          },

          left: {
            style: 'thin',
            color: { rgb: '000000' }
          },

          right: {
            style: 'thin',
            color: { rgb: '000000' }
          }
        };

        // body alignment
        if (R > 3) {

          ws[cellAddress].s.alignment = {
            vertical: 'center',
            horizontal: 'center',
            wrapText: true
          };
        }
      }
    }

    // ================= COLUMN WIDTH =================

    ws['!cols'] = [
      { wch: 12 },
      { wch: 12 },
      { wch: 18 },
      { wch: 15 },
      { wch: 35 },
      { wch: 18 },
      { wch: 30 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 }
    ];

    // ================= ROW HEIGHT =================

    ws['!rows'] = [
      { hpx: 35 },
      { hpx: 25 }
    ];

    // ================= WORKBOOK =================

    const wb: XLSX.WorkBook =
      XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      'Seed_Report'
    );

    // ================= DOWNLOAD =================

    XLSX.writeFile(
      wb,
      `Seed_Report_${Date.now()}.xlsx`
    );
  }
}
