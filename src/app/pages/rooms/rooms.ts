import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { RoomService } from '../../core/services/room/room';
import {
  RoomCreateRequest,
  RoomDTO,
  RoomStatsDTO,
  RoomUpdateRequest,
  getRoomDisplayName,
} from '../../core/services/room/room.dto';
import { DepartmentService } from '../../core/services/department/department';
import { DepartmentDTO } from '../../core/services/department/department.dto';
import { UserService } from '../../core/services/user/user';
import { UserDTO } from '../../core/services/user/user.dto';
import { RoomTableComponent } from './components/room-table/room-table';
import { RoomFormModalComponent } from './components/room-form-modal/room-form-modal';
import { BedManagementModalComponent } from './components/bed-management-modal/bed-management-modal';
import { RoomPageSkeletonComponent } from './components/room-page-skeleton/room-page-skeleton';
import { toast } from '@spartan-ng/brain/sonner';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    RoomTableComponent,
    RoomFormModalComponent,
    BedManagementModalComponent,
    RoomPageSkeletonComponent,
  ],
  templateUrl: './rooms.html',
})
export class RoomsComponent implements OnInit {
  private roomService = inject(RoomService);
  private departmentService = inject(DepartmentService);
  private userService = inject(UserService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  // Full dataset from GET /rooms, before any client-side department/type/search
  // filtering; used for pagination slicing and to seed the create-room name suggestion.
  allRooms: RoomDTO[] = [];

  rooms: RoomDTO[] = [];
  departments: DepartmentDTO[] = [];
  doctors: UserDTO[] = [];
  urgencyRoomNames: string[] = [];
  stats: RoomStatsDTO | null = null;

  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 10;
  searchQuery = '';
  selectedDepartmentId: number | null = null;
  selectedType: string | null = null;
  isLoading = true;

  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedRoom: RoomDTO | null = null;

  isBedsModalOpen = false;
  roomForBeds: RoomDTO | null = null;

  ngOnInit() {
    this.headerService.setHeader(
      'Rooms Management',
      'Live infrastructure view — consultation rooms, urgency rooms & beds',
    );
    this.loadPageData();
  }

  loadDepartments() {
    this.departmentService.getDepartments(0, 100).subscribe({
      next: (res) => {
        this.departments = res.data.items;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading departments:', err);
        toast.error('Failed to load departments.');
      },
    });
  }

  loadDoctors() {
    this.userService.getUsers(0, 200, '', 'DOCTOR').subscribe({
      next: (res) => {
        this.doctors = res.data?.items ?? [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading doctors:', err),
    });
  }

  loadUrgencyRoomNames() {
    this.roomService.getUrgencyRoomNames().subscribe({
      next: (res) => {
        this.urgencyRoomNames = res.data ?? [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading urgency room names:', err),
    });
  }

  // GET /rooms returns the full list (no pagination/search support), so it's
  // fetched once and department/type/search/pagination are all applied client-side.
  // This also keeps `allRooms` complete for the create-room name suggestion,
  // regardless of what's currently filtered in the table.
  loadRooms() {
    this.loadPageData();
  }

  loadPageData() {
    this.isLoading = true;
    this.cdr.detectChanges();

    forkJoin({
      rooms: this.roomService.getRooms(),
      departments: this.departmentService.getDepartments(0, 100),
      doctors: this.userService.getUsers(0, 200, '', 'DOCTOR'),
      urgencyRoomNames: this.roomService.getUrgencyRoomNames(),
      stats: this.roomService.getRoomStats(),
    }).subscribe({
      next: ({ rooms, departments, doctors, urgencyRoomNames, stats }) => {
        this.allRooms = rooms.data;
        this.departments = departments.data.items;
        this.doctors = doctors.data?.items ?? [];
        this.urgencyRoomNames = urgencyRoomNames.data ?? [];
        this.stats = stats.data;
        this.applyClientFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading rooms page:', err);
        toast.error('Failed to load rooms data.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  applyClientFilters() {
    let filtered = this.allRooms;

    if (this.selectedDepartmentId) {
      filtered = filtered.filter((room) => room.departmentId === this.selectedDepartmentId);
    }

    if (this.selectedType) {
      filtered = filtered.filter((room) => room.roomType === this.selectedType);
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (room) =>
          room.roomCode.toLowerCase().includes(query) ||
          getRoomDisplayName(room).toLowerCase().includes(query) ||
          room.departmentName.toLowerCase().includes(query),
      );
    }

    this.totalElements = filtered.length;
    this.totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    this.rooms = filtered.slice(
      this.currentPage * this.pageSize,
      this.currentPage * this.pageSize + this.pageSize,
    );
    this.cdr.detectChanges();
  }

  loadStats() {
    this.roomService.getRoomStats().subscribe({
      next: (res) => {
        this.stats = res.data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading room statistics:', err),
    });
  }

  onSearch() {
    this.currentPage = 0;
    this.applyClientFilters();
  }

  onFilterChange() {
    this.currentPage = 0;
    this.applyClientFilters();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.applyClientFilters();
    }
  }

  openAddModal() {
    this.modalMode = 'create';
    this.selectedRoom = null;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  openEditModal(room: RoomDTO) {
    this.modalMode = 'edit';
    this.selectedRoom = room;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedRoom = null;
    this.cdr.detectChanges();
  }

  openBedsModal(room: RoomDTO) {
    this.roomForBeds = room;
    this.isBedsModalOpen = true;
    this.cdr.detectChanges();
  }

  closeBedsModal() {
    this.isBedsModalOpen = false;
    this.roomForBeds = null;
    this.loadPageData();
    this.cdr.detectChanges();
  }

  handleSaveRoom(formData: RoomCreateRequest | RoomUpdateRequest) {
    this.isLoading = true;
    this.cdr.detectChanges();

    if (this.modalMode === 'create') {
      this.roomService.createRoom(formData as RoomCreateRequest).subscribe({
        next: () => {
          this.closeModal();
          toast.success('Room created successfully!');
          this.loadPageData();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error(err?.error?.message || 'Failed to create room.');
          this.cdr.detectChanges();
        },
      });
    } else if (this.modalMode === 'edit' && this.selectedRoom) {
      this.roomService.updateRoom(this.selectedRoom.id, formData as RoomUpdateRequest).subscribe({
        next: () => {
          this.closeModal();
          toast.success('Room updated successfully!');
          this.loadPageData();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error(err?.error?.message || 'Failed to update room.');
          this.cdr.detectChanges();
        },
      });
    }
  }

  onDeleteRoom(room: RoomDTO) {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.roomService.deleteRoom(room.id).subscribe({
      next: () => {
        toast.success(`Room "${getRoomDisplayName(room)}" deleted successfully.`);
        this.loadPageData();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        toast.error(err?.error?.message || 'Failed to delete room. Check for occupied beds.');
        this.cdr.detectChanges();
      },
    });
  }
}
