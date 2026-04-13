import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {combineLatest, Observable, startWith, Subscription} from 'rxjs';
import {map, take} from 'rxjs/operators';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule, FormsModule
} from '@angular/forms';
import { PositionService } from '../../services/position.service';
import { DepartmentService } from '../../../departments/services/department.service';
import { Position } from '../../models/position.model';
import { Department } from '../../../departments/models/department.model';
import {SearchService} from '../../../../shared/services/search.service';

declare const bootstrap: any;

@Component({
  selector: 'app-position',
  standalone: true,
  templateUrl: './position.html',
  styleUrls: ['./position.css'],
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
})
export class PositionComponent implements OnInit, OnDestroy {

  positions$!: Observable<Position[]>;
  filteredPositions$!: Observable<Position[]>;
  departments$!: Observable<Department[]>;
  departments: Department[] = [];
  searchQuery = '';

  positionForm!: FormGroup;

  addModal: any;
  addError = '';
  addSuccess = '';

  updateModal: any;
  successMessage = '';
  errorMessage = '';

  deleteModal: any;
  positionToDelete: { id: string; name: string } | null = null;
  deleteError = '';

  selectedId: string | null = null;

  private positionService = inject(PositionService);
  private departmentService = inject(DepartmentService);
  private searchService = inject(SearchService);
  private sub = new Subscription();

  constructor(private fb: FormBuilder) {
    this.positions$ = this.positionService.getPositions();
    this.departments$ = this.departmentService.getDepartments();
  }

  ngOnInit() {
    this.positionForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      departmentId: ['', Validators.required]
    });

    this.initFilteredPositions();
    this.sub.add(
      this.departments$.subscribe(departments => {
        this.departments = departments;
      })
    );
  }

  private initFilteredPositions() {
    this.filteredPositions$ = combineLatest([
      this.positions$,
      this.searchService.getSearchQuery().pipe(startWith(''))
    ]).pipe(
      map(([positions, query]) => {
        if (!query.trim()) return positions;

        const q = query.toLowerCase().trim();
        return positions.filter(pos =>
          pos.name.toLowerCase().includes(q) ||
          (pos.description && pos.description.toLowerCase().includes(q)) ||
          (pos.department && pos.department.name.toLowerCase().includes(q)) ||
          this.getDepartmentName(pos.departmentId).toLowerCase().includes(q)
        );
      })
    );
  }

  openAddModal() {
    this.positionForm.reset();
    this.addError = '';
    this.addSuccess = '';
    const modalEl = document.getElementById('addPositionModal');
    this.addModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.addModal.show();
  }

  openEditModal(pos: Position) {
    this.selectedId = pos.id!;
    this.positionForm.patchValue({
      name: pos.name,
      description: pos.description || '',
      departmentId: pos.departmentId
    });
    this.successMessage = '';
    this.errorMessage = '';
    const modalEl = document.getElementById('updatePositionModal');
    this.updateModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    this.updateModal.show();
  }

  openDeleteModal(id: string | undefined) {
    if (!id) return;

    this.sub.add(
      this.positions$.pipe(take(1)).subscribe(list => {
        const pos = list.find(p => p.id === id);
        if (pos) {
          this.positionToDelete = { id: pos.id, name: pos.name };
          this.deleteError = '';
          const modalEl = document.getElementById('deletePositionModal');
          this.deleteModal = bootstrap.Modal.getOrCreateInstance(modalEl);
          this.deleteModal.show();
        }
      })
    );
  }

  onSearchSubmit() {
    this.searchService.setSearchQuery(this.searchQuery);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  async confirmAdd() {
    if (this.positionForm.invalid) {
      this.positionForm.markAllAsTouched();
      this.addError = 'Please fill in all required fields correctly.';
      return;
    }

    try {
      this.addError = '';
      this.addSuccess = '';
      const { name, description, departmentId } = this.positionForm.value;
      this.positionService.createPosition(name, description, departmentId).subscribe({
        next: () => {
          this.addSuccess = 'Position added successfully!';
          this.refreshPositions();
          setTimeout(() => {
            this.addModal.hide();
            this.positionForm.reset();
            this.addSuccess = '';
          }, 1500);
        },
        error: (err: any) => {
          this.addError = err.error?.message || 'Failed to add position. Please try again.';
        }
      });
    } catch (err: any) {
      this.addError = err.message || 'Failed to add position. Please try again.';
    }
  }

  confirmUpdate() {
    if (this.positionForm.invalid) {
      this.positionForm.markAllAsTouched();
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    if (!this.selectedId) {
      this.errorMessage = 'Position ID is missing.';
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    const { name, description, departmentId } = this.positionForm.value;
    this.positionService.updatePosition(this.selectedId, {name, description, departmentId}).subscribe({
      next: () => {
        this.successMessage = 'Position updated successfully!';
        this.refreshPositions();
        setTimeout(() => {
          this.updateModal.hide();
          this.positionForm.reset();
          this.successMessage = '';
        }, 1500);
      },
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Failed to update position. Please try again.';
      }
    });
  }

  confirmDelete() {
    if (!this.positionToDelete) return;

    this.deleteError = '';
    this.positionService.deletePosition(this.positionToDelete.id).subscribe({
      next: () => {
        this.deleteModal.hide();
        this.positionToDelete = null;
        this.refreshPositions();
      },
      error: (err: any) => {
        this.deleteError = err.error?.message || 'Failed to delete position. Please try again.';
      }
    });
  }

  onModalCancel() {
    this.positionForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  deletePosition(id: string | undefined) {
    this.openDeleteModal(id);
  }

  refreshPositions() {
  }

  getDepartmentName(departmentId: string): string {
    const dept = this.departments.find(d => d.id === departmentId);
    return dept ? dept.name : departmentId;
  }
}

