import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { doctors } from "@/services/mockData";
import { getDoctorById, appointments, visits, patients, getPatientById, Appointment, Visit } from '@/services/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  Stethoscope, 
  Calendar, 
  Clock, 
  User,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const DoctorProfile: React.FC = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
 // const doctor = getDoctorById(doctorId || '');
  


 

  const doctor =
    doctors.find((d) => d.id === doctorId) || doctors[0];    
 



   
  if (!doctor) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold text-foreground">
          {t("doctors.doctorNotFound")}
        </h2>
        <p className="text-muted-foreground">
          {t("doctors.doctorNotFoundDesc")}
        </p>
        <Button onClick={() => navigate("/doctors")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("doctors.backToDoctors")}
        </Button>
      </div>
    );
  }
   

  // Get doctor's appointments
  const doctorAppointments = appointments.filter(a => a.doctorId === doctorId);
  const upcomingAppointments = doctorAppointments.filter(a => 
    a.status === 'Scheduled' || a.status === 'Confirmed'
  );
  const pastAppointments = doctorAppointments.filter(a => 
    a.status === 'Completed' || a.status === 'Cancelled'
  );

  // Get doctor's visits
  const doctorVisits = visits.filter(v => v.doctorId === doctorId);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'Scheduled': 'default',
      'Confirmed': 'default',
      'Completed': 'secondary',
      'Cancelled': 'destructive',
      'In Progress': 'outline'
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'Cancelled':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'In Progress':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <button 
          onClick={() => navigate('/doctors')} 
          className="hover:text-foreground transition-colors"
        >
          {t('doctors.title')}
        </button>
        <span className="flex items-center justify-center">
          <ArrowLeft className="h-4 w-4 rotate-180" />
        </span>
        <span className="text-foreground font-medium">
          Dr. {doctor.firstName} {doctor.lastName}
        </span>
      </nav>

      {/* Doctor Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Stethoscope className="w-10 h-10 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl">
                Dr. {doctor.firstName} {doctor.lastName}
              </CardTitle>
              <CardDescription className="mt-1">
                <Badge variant="secondary" className="text-sm">
                  {doctor.specialty}
                </Badge>
              </CardDescription>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{doctor.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  <span>{doctor.email}</span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingAppointments.length}</p>
                <p className="text-sm text-muted-foreground">{t('doctors.upcomingAppointments')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-500/10">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pastAppointments.filter(a => a.status === 'Completed').length}</p>
                <p className="text-sm text-muted-foreground">{t('doctors.completedAppointments')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-500/10">
                <User className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{doctorVisits.length}</p>
                <p className="text-sm text-muted-foreground">{t('doctors.totalVisits')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Appointments and Visits */}
      <Tabs defaultValue="upcoming" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upcoming">{t('doctors.upcomingAppointments')}</TabsTrigger>
          <TabsTrigger value="past">{t('doctors.pastAppointments')}</TabsTrigger>
          <TabsTrigger value="visits">{t('doctors.visitHistory')}</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>{t('doctors.upcomingAppointments')}</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('appointments.patient')}</TableHead>
                      <TableHead>{t('appointments.date')}</TableHead>
                      <TableHead>{t('appointments.time')}</TableHead>
                      <TableHead>{t('appointments.type')}</TableHead>
                      <TableHead>{t('patients.status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcomingAppointments.map((apt) => {
                      const patient = getPatientById(apt.patientId);
                      return (
                        <TableRow 
                          key={apt.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/patients/${apt.patientId}`)}
                        >
                          <TableCell className="font-medium">
                            {patient ? `${patient.firstName} ${patient.lastName}` : apt.patientId}
                          </TableCell>
                          <TableCell>{apt.date}</TableCell>
                          <TableCell>{apt.time}</TableCell>
                          <TableCell>{apt.type}</TableCell>
                          <TableCell>{getStatusBadge(apt.status)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t('doctors.noUpcoming')}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past">
          <Card>
            <CardHeader>
              <CardTitle>{t('doctors.pastAppointments')}</CardTitle>
            </CardHeader>
            <CardContent>
              {pastAppointments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('appointments.patient')}</TableHead>
                      <TableHead>{t('appointments.date')}</TableHead>
                      <TableHead>{t('appointments.time')}</TableHead>
                      <TableHead>{t('appointments.type')}</TableHead>
                      <TableHead>{t('patients.status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastAppointments.map((apt) => {
                      const patient = getPatientById(apt.patientId);
                      return (
                        <TableRow 
                          key={apt.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/patients/${apt.patientId}`)}
                        >
                          <TableCell className="font-medium">
                            {patient ? `${patient.firstName} ${patient.lastName}` : apt.patientId}
                          </TableCell>
                          <TableCell>{apt.date}</TableCell>
                          <TableCell>{apt.time}</TableCell>
                          <TableCell>{apt.type}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(apt.status)}
                              {getStatusBadge(apt.status)}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t('doctors.noPast')}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="visits">
          <Card>
            <CardHeader>
              <CardTitle>{t('doctors.visitHistory')}</CardTitle>
            </CardHeader>
            <CardContent>
              {doctorVisits.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('visits.visitId')}</TableHead>
                      <TableHead>{t('appointments.patient')}</TableHead>
                      <TableHead>{t('appointments.date')}</TableHead>
                      <TableHead>{t('appointments.type')}</TableHead>
                      <TableHead>{t('visits.diagnosis')}</TableHead>
                      <TableHead>{t('patients.status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {doctorVisits.map((visit) => {
                      const patient = getPatientById(visit.patientId);
                      return (
                        <TableRow 
                          key={visit.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/patients/${visit.patientId}/visits/${visit.id}`)}
                        >
                          <TableCell className="font-mono text-sm">{visit.id}</TableCell>
                          <TableCell className="font-medium">
                            {patient ? `${patient.firstName} ${patient.lastName}` : visit.patientId}
                          </TableCell>
                          <TableCell>{visit.date}</TableCell>
                          <TableCell>{visit.type}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {visit.diagnosis || '-'}
                          </TableCell>
                          <TableCell>{getStatusBadge(visit.status)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">{t('doctors.noVisits')}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DoctorProfile;
