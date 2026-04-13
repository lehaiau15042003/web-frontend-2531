import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {combineLatest, Observable, startWith, Subscription} from 'rxjs';
import {map, take} from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {EmployeeService} from '../../services/employee.service';
import {Employee} from '../../models/employee.model';
import {SearchService} from '../../../../shared/services/search.service';
import {EmployeeStatus} from '../../../../shared/enums/employee.enum';
import {DepartmentService} from '../../../departments/services/department.service';
import {Department} from '../../../departments/models/department.model';
import {PositionService} from '../../../positions/services/position.service';
import {Position} from '../../../positions/models/position.model';

declare const bootstrap: any;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './employee.html',
  styleUrls: ['./employee.css']
})
export class EmployeeComponent implements OnInit, OnDestroy {

  statusList = [
    { value: EmployeeStatus.WORKING, label: 'Working' },
    { value: EmployeeStatus.RESIGNED, label: 'Resigned' },
  ];

  addForm!: FormGroup;
  updateForm!: FormGroup;

  addModal: any;
  addError = '';
  addSuccess = '';

  updateModal: any;
  successMessage = '';
  errorMessage = '';

  deleteModal: any;
  employeeToDelete: { id: string; name: string } | null = null;
  deleteError = '';

  searchQuery = '';

  private employeeService = inject(EmployeeService);
  private searchService = inject(SearchService);
  private departmentService = inject(DepartmentService);
  private positionService = inject(PositionService);

  emp!: Observable<Employee[]>;
  filteredEmp$!: Observable<Employee[]>;
  departments$!: Observable<Department[]>;
  departments: Department[] = [];
  positions: Position[] = [];
  private sub = new Subscription();

  constructor(private fb: FormBuilder) {
    this.emp = this.employeeService.getEmployees();
    this.departments$ = this.departmentService.getDepartments();
  }

  private initForms() {
    this.addForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      positionId: ['', Validators.required],
      departmentId: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      email: ['', [Validators.required, Validators.email]],
      status: [EmployeeStatus.WORKING],
      startDate: ['', Validators.required],
      avatar: [''],
    });

    this.updateForm = this.fb.group({
      id: [''],
      name: ['', [Validators.required, Validators.minLength(2)]],
      positionId: ['', Validators.required],
      departmentId: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      email: ['', [Validators.required, Validators.email]],
      status: [EmployeeStatus.WORKING],
      startDate: ['', Validators.required],
      avatar: [''],
    });
  }

  initFilteredEmployees() {
    this.filteredEmp$ = combineLatest([
      this.emp,
      this.searchService.getSearchQuery().pipe(startWith(''))
    ]).pipe(
      map(([employees, query]) => {
        if (!query.trim()) return employees;

        const q = query.toLowerCase().trim();
        return employees.filter(emp =>
          emp.name.toLowerCase().includes(q) ||
          emp.department?.name?.toLowerCase().includes(q) ||
          emp.email?.toLowerCase().includes(q) ||
          emp.phoneNumber?.toLowerCase().includes(q) ||
          emp.position?.toLowerCase().includes(q) ||
          emp.status?.toLowerCase().includes(q)
        );
      })
    );
  }

  ngOnInit(): void {
    this.initForms();
    this.initFilteredEmployees();

    this.sub.add(
      this.departments$.subscribe(departments => {
        this.departments = departments;
      })
    );

    this.sub.add(
      this.positionService.getPositions().subscribe(positions => {
        this.positions = positions;
      })
    );
  }

  async openAddModal() {
    this.addForm.reset();
    const modalEl = document.getElementById('addItemModal');
    this.addModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.addModal.show();
  }

  async confirmAdd() {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      this.addError = 'Please fill in all required fields correctly.';
      return;
    }

    try {
      this.addError = '';
      this.addSuccess = '';
      const formValue = this.addForm.value;
      const department = this.departments.find(d => d.id === formValue.departmentId);
      if (!department) {
        this.addError = 'Department not found.';
        return;
      }

      const position = this.positions.find(p => p.id === formValue.positionId);
      if (!position) {
        this.addError = 'Position not found.';
        return;
      }

      const employeeData = {
        ...formValue,
        department: department,
        position: position,
      };
      delete employeeData.positionId;

      await this.employeeService.addEmployee(employeeData);
      this.addSuccess = 'Employee added successfully!';
      setTimeout(() => {
        this.addModal.hide();
        this.addForm.reset();
        this.addSuccess = '';
      }, 1500);
    } catch (err: any) {
      this.addError = err.message || 'Failed to add employee. Please try again.';
    }
  }

  openDeleteModal(id: string | undefined) {
    if (!id) return;

    this.sub.add(
      this.emp.pipe(take(1)).subscribe(list => {
        const emp = list.find(x => x.id === id);
        if (emp) {
          this.employeeToDelete = { id: emp.id, name: emp.name };
          this.deleteError = '';
          const modalEl = document.getElementById('deleteModal');
          this.deleteModal = bootstrap.Modal.getOrCreateInstance(modalEl);
          this.deleteModal.show();
        }
      })
    );
  }

  async confirmDelete() {
    if (!this.employeeToDelete) return;

    try {
      this.deleteError = '';
      await this.employeeService.deleteEmployee(this.employeeToDelete.id);
      this.deleteModal.hide();
      this.employeeToDelete = null;
    } catch (err: any) {
      this.deleteError = err.message || 'Failed to delete employee. Please try again.';
    }
  }

  onDeleteModalCancel() {
    this.employeeToDelete = null;
    this.deleteError = '';
  }


  openUpdateModal(id: string | undefined) {
    this.sub.add(
      this.emp.pipe(take(1)).subscribe(list => {
        const emp = list.find(x => x.id === id);
        if (emp) {
          this.updateForm.patchValue({
            ...emp,
            departmentId: emp.department?.id || ''
          });
        }
      })
    );
    const modalEl = document.getElementById('updateModal');
    this.updateModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.updateModal.show();
  }


  async confirmUpdate() {
    if (this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    const id = this.updateForm.get('id')?.value;
    if (!id) {
      this.errorMessage = 'Employee ID is missing.';
      return;
    }

    try {
      this.errorMessage = '';
      this.successMessage = '';
      const { id: _, departmentId, ...restData } = this.updateForm.value;

      const department = this.departments.find(d => d.id === departmentId);
      if (!department) {
        this.errorMessage = 'Department not found.';
        return;
      }

      const updateData = {
        ...restData,
        department: department
      };

      await this.employeeService.updateEmployee(id, updateData);
      this.successMessage = 'Employee updated successfully!';
      setTimeout(() => {
        this.updateModal.hide();
        this.updateForm.reset();
        this.successMessage = '';
      }, 1500);
    } catch (err: any) {
      this.errorMessage = err.message || 'Failed to update employee. Please try again.';
    }
  }

  onModalCancel() {
    this.updateForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  onSearchSubmit() {
    this.searchService.setSearchQuery(this.searchQuery);
  }


  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
