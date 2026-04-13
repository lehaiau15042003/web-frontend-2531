import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {Observable, Subscription, BehaviorSubject, combineLatest} from 'rxjs';
import {map, take, startWith} from 'rxjs/operators';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule, FormsModule
} from '@angular/forms';
import { DepartmentService } from '../../services/department.service';
import {Department} from '../../models/department.model';

declare const bootstrap: any;

@Component({
  selector: 'app-department',
  standalone: true,
  templateUrl: './department.html',
  styleUrls: ['./department.css'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
})
export class DepartmentComponent implements OnInit, OnDestroy {

  departments$!: Observable<Department[]>;
  filteredDepartments$!: Observable<Department[]>;
  departments: Department[] = [];
  private searchQuery$ = new BehaviorSubject<string>('');
  searchQuery = '';

  departmentForm!: FormGroup;

  addModal: any;
  addError = '';
  addSuccess = '';

  updateModal: any;
  successMessage = '';
  errorMessage = '';

  deleteModal: any;
  departmentToDelete: { id: string; name: string } | null = null;
  deleteError = '';

  selectedId: string | null = null;

  private departmentService = inject(DepartmentService);
  private sub = new Subscription();

  constructor(private fb: FormBuilder) {
    this.departments$ = this.departmentService.getDepartments();
  }

  ngOnInit() {
    this.departmentForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });

    this.initFilteredDepartments();
    this.sub.add(
      this.departments$.subscribe(departments => {
        this.departments = departments;
      })
    );
  }

  private initFilteredDepartments() {
    this.filteredDepartments$ = combineLatest([
      this.departments$,
      this.searchQuery$.pipe(startWith(''))
    ]).pipe(
      map(([departments, query]) => {
        if (!query.trim()) {
          return departments;
        }
        const q = query.toLowerCase().trim();
        return departments.filter(dept => {
          const name = (dept.name || '').toLowerCase().trim();
          const description = (dept.description || '').toLowerCase().trim();
          return name.includes(q) || description.includes(q);
        });
      })
    );
  }

  openAddModal() {
    this.departmentForm.reset();
    this.addError = '';
    this.addSuccess = '';
    const modalEl = document.getElementById('addDepartmentModal');
    this.addModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.addModal.show();
  }

  openEditModal(dep: Department) {
    this.selectedId = dep.id!;
    this.departmentForm.patchValue({
      name: dep.name,
      description: dep.description
    });
    this.successMessage = '';
    this.errorMessage = '';
    const modalEl = document.getElementById('updateDepartmentModal');
    this.updateModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.updateModal.show();
  }

  openDeleteModal(id: string | undefined) {
    if (!id) return;
    this.sub.add(
      this.departments$.pipe(take(1)).subscribe(list => {
        const dep = list.find(d => d.id === id);
        if (dep) {
          this.departmentToDelete = { id: dep.id, name: dep.name };
          this.deleteError = '';
          const modalEl = document.getElementById('deleteDepartmentModal');
          this.deleteModal = bootstrap.Modal.getOrCreateInstance(modalEl);
          this.deleteModal.show();
        }
      })
    );
  }

  onSearchSubmit() {
    this.searchQuery$.next(this.searchQuery);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  async confirmAdd() {
    if (this.departmentForm.invalid) {
      this.departmentForm.markAllAsTouched();
      this.addError = 'Please fill in all required fields correctly.';
      return;
    }

    try {
      this.addError = '';
      this.addSuccess = '';
      const { name, description } = this.departmentForm.value;
      this.departmentService.createDepartment(name, description).subscribe({
        next: () => {
          this.addSuccess = 'Department added successfully!';
          this.refreshDepartments();
          setTimeout(() => {
            this.addModal.hide();
            this.departmentForm.reset();
            this.addSuccess = '';
          }, 1500);
        },
        error: (err: any) => {
          this.addError = err.message || 'Failed to add department. Please try again.';
        }
      });
      this.addSuccess = 'Department added successfully!';
      this.refreshDepartments();
      setTimeout(() => {
        this.addModal.hide();
        this.departmentForm.reset();
        this.addSuccess = '';
      }, 1500);
    } catch (err: any) {
      this.addError = err.message || 'Failed to add department. Please try again.';
    }
  }

  confirmUpdate() {
    if (this.departmentForm.invalid) {
      this.departmentForm.markAllAsTouched();
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    if (!this.selectedId) {
      this.errorMessage = 'Department ID is missing.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    const { name, description } = this.departmentForm.value;
    this.departmentService.updateDepartment(this.selectedId, {name, description}).subscribe({
      next: () => {
        this.successMessage = 'Department updated successfully!';
        this.refreshDepartments();
        setTimeout(() => {
          this.updateModal.hide();
          this.departmentForm.reset();
          this.successMessage = '';
        }, 1500);
      },
      error: (err: any) => {
        this.errorMessage = err.message || 'Failed to update department. Please try again.';
      }
    });
  }

  confirmDelete() {
    if (!this.departmentToDelete) return;

    this.deleteError = '';
    this.departmentService.deleteDepartment(this.departmentToDelete.id).subscribe({
      next: () => {
        this.deleteModal.hide();
        this.departmentToDelete = null;
        this.refreshDepartments();
      },
      error: (err: any) => {
        this.deleteError = err.error?.message || 'Cannot delete this department. It may be in use.';
      }
    });
  }

  onModalCancel() {
    this.departmentForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteDepartment(id: string | undefined) {
    this.openDeleteModal(id);
  }

  refreshDepartments() {
  }
}
