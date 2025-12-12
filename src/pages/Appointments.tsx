import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Calendar, Clock, Check, X, FileCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import StatusBadge from '@/components/StatusBadge';
import { toast } from 'sonner';
import { 
  getAllAppointments, 
  getPatientById, 
  getDoctorById,
  addAppointment,
  patients,
  doctors,
  Appointment
} from '@/services/mockData';

const Appointments: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [appointments, setAppointments] = useState<Appointment[]>(getAllAppointments());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // New appointment form state
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    time: '',
    type: 'Checkup'
  });

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    if (filterStatus === 'all') return true;
    return apt.status === filterStatus;
  });

  // Group appointments by date
  const groupedAppointments = filteredAppointments.reduce((groups, apt) => {
    const date = apt.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(apt);
    return groups;
  }, {} as Record<string, Appointment[]>);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!newAppointment.patientId) {
      newErrors.patientId = t('validation.required');
    }
    if (!newAppointment.doctorId) {
      newErrors.doctorId = t('validation.required');
    }
    if (!newAppointment.date) {
      newErrors.date = t('validation.required');
    }
    if (!newAppointment.time) {
      newErrors.time = t('validation.required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddAppointment = () => {
    if (!validateForm()) {
      toast.error(t('toast.fillRequired'));
      return;
    }

    const created = addAppointment({
      ...newAppointment,
      status: 'Scheduled',
      hasVisitRecord: false
    });

    setAppointments([...appointments, created].sort((a, b) => {
      const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    }));
    
    setIsAddModalOpen(false);
    setNewAppointment({
      patientId: '',
      doctorId: '',
      date: '',
      time: '',
      type: 'Checkup'
    });
    setErrors({});
    
    toast.success(t('toast.appointmentScheduled'));
  };

  const formatDateHeader = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return t('appointments.today');
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return t('appointments.tomorrow');
    }
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-muted-foreground">
            {t('appointments.scheduleAndManage')}
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('appointments.allAppointments')}</SelectItem>
              <SelectItem value="Scheduled">{t('appointments.scheduled')}</SelectItem>
              <SelectItem value="Confirmed">{t('appointments.confirmed')}</SelectItem>
              <SelectItem value="Completed">{t('appointments.completed')}</SelectItem>
              <SelectItem value="Cancelled">{t('appointments.cancelled')}</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                {t('appointments.newAppointment')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('appointments.scheduleAppointment')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <label className="input-label">{t('appointments.patient')} *</label>
                  <Select 
                    value={newAppointment.patientId} 
                    onValueChange={(value) => setNewAppointment({...newAppointment, patientId: value})}
                  >
                    <SelectTrigger className={errors.patientId ? 'border-destructive' : ''}>
                      <SelectValue placeholder={t('appointments.selectPatient')} />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.patientId && <p className="text-xs text-destructive mt-1">{errors.patientId}</p>}
                </div>

                <div>
                  <label className="input-label">{t('appointments.doctor')} *</label>
                  <Select 
                    value={newAppointment.doctorId} 
                    onValueChange={(value) => setNewAppointment({...newAppointment, doctorId: value})}
                  >
                    <SelectTrigger className={errors.doctorId ? 'border-destructive' : ''}>
                      <SelectValue placeholder={t('appointments.selectDoctor')} />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map(d => (
                        <SelectItem key={d.id} value={d.id}>
                          Dr. {d.firstName} {d.lastName} - {d.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.doctorId && <p className="text-xs text-destructive mt-1">{errors.doctorId}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">{t('appointments.date')} *</label>
                    <Input 
                      type="date"
                      className={errors.date ? 'border-destructive' : ''}
                      value={newAppointment.date}
                      onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                    />
                    {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
                  </div>
                  <div>
                    <label className="input-label">{t('appointments.time')} *</label>
                    <Input 
                      type="time"
                      className={errors.time ? 'border-destructive' : ''}
                      value={newAppointment.time}
                      onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
                    />
                    {errors.time && <p className="text-xs text-destructive mt-1">{errors.time}</p>}
                  </div>
                </div>

                <div>
                  <label className="input-label">{t('appointments.type')}</label>
                  <Select 
                    value={newAppointment.type} 
                    onValueChange={(value) => setNewAppointment({...newAppointment, type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Checkup">{t('appointments.checkup')}</SelectItem>
                      <SelectItem value="Follow-up">{t('appointments.followUp')}</SelectItem>
                      <SelectItem value="Consultation">{t('appointments.consultation')}</SelectItem>
                      <SelectItem value="Emergency">{t('appointments.emergency')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => {
                    setIsAddModalOpen(false);
                    setErrors({});
                  }}>
                    {t('common.cancel')}
                  </Button>
                  <Button onClick={handleAddAppointment}>
                    {t('appointments.newAppointment')}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Calendar View */}
      <div className="space-y-6">
        {Object.entries(groupedAppointments).map(([date, dateAppointments]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">{formatDateHeader(date)}</h3>
              <span className="text-sm text-muted-foreground">
                ({dateAppointments.length} {t('appointments.title').toLowerCase()})
              </span>
            </div>
            
            <div className="grid gap-3">
              {dateAppointments.map((apt) => (
                <AppointmentCard 
                  key={apt.id} 
                  appointment={apt} 
                  onClick={() => navigate(`/patients/${apt.patientId}`)}
                />
              ))}
            </div>
          </div>
        ))}
        
        {Object.keys(groupedAppointments).length === 0 && (
          <div className="bg-card rounded-xl shadow-card border border-border/50 p-12 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">{t('appointments.noAppointments')}</h3>
            <p className="text-muted-foreground">
              {filterStatus !== 'all' 
                ? t('appointments.noAppointmentsFiltered', { status: filterStatus.toLowerCase() })
                : t('appointments.scheduleFirst')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Appointment Card Component
const AppointmentCard: React.FC<{ appointment: Appointment; onClick: () => void }> = ({ appointment, onClick }) => {
  const { t } = useTranslation();
  const patient = getPatientById(appointment.patientId);
  const doctor = getDoctorById(appointment.doctorId);

  const getStatusIcon = () => {
    switch (appointment.status) {
      case 'Completed':
        return <Check className="w-4 h-4 text-success" />;
      case 'Cancelled':
        return <X className="w-4 h-4 text-destructive" />;
      default:
        return null;
    }
  };

  return (
    <div 
      className="bg-card rounded-xl shadow-card border border-border/50 p-4 hover:shadow-lg transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 min-w-[100px]">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{appointment.time}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div>
              <p className="font-medium">{patient?.firstName} {patient?.lastName}</p>
              <p className="text-xs text-muted-foreground">{appointment.patientId}</p>
            </div>
          </div>
          
          <div className="hidden md:block">
            <p className="text-sm">Dr. {doctor?.lastName}</p>
            <p className="text-xs text-muted-foreground">{doctor?.specialty}</p>
          </div>
          
          <div className="hidden lg:block">
            <span className="text-sm bg-muted px-2 py-1 rounded">{appointment.type}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {appointment.hasVisitRecord && (
            <div className="flex items-center gap-1 text-xs text-success">
              <FileCheck className="w-4 h-4" />
              <span className="hidden sm:inline">{t('appointments.visitRecorded')}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <StatusBadge status={appointment.status} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointments;
