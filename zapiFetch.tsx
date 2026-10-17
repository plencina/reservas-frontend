import { apiFetch } from "./src/api/client"

const uses = async () => {

    //MyAppointment.tsx
    const data = await apiFetch(`/api/appointments/${element._id}`)

    // AppointmentQR.tsx
    await apiFetch(`/api/appointments/${appointment._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'canceled' })
    })

    // SubmitButton.tsx
    const data = await apiFetch('/api/appointments', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

    // AppointmentsPanel.tsx

    await apiFetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });

    await apiFetch(`/api/appointments/${id}`, {
        method: 'DELETE',
    });

    // DateSelector.tsx
    const configurationObject = await apiFetch('/api/config')

    // StaffConfigPanel.tsx
    const data = await apiFetch('/api/config')

    await apiFetch('/api/config', {
        method: 'PUT',
        body: JSON.stringify({ systemStatus, timezone, defaultSchedule })
    })

    // ServiceSelector.tsx
    const data = await apiFetch('/api/services');

    // ServicePanel.tsx
    const data = await apiFetch('/api/services');

    await apiFetch(`/api/services/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

    await apiFetch('/api/services', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

    await apiFetch(`/api/services/${id}`, { method: 'DELETE' });

    // useAvailability.ts
    const data = await apiFetch(
        `/api/staff/availability?date=${date}&duration=${duration}&serviceId=${serviceId}`
    );

    // AppointmentsPanel.tsx
    const data = await apiFetch(`/api/staff/appointments?requestNumber=${pageNumber}`);

    //staffManagementPanel.tsx
    await apiFetch(`/api/staff/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });

    await apiFetch('/api/staff', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

    await apiFetch(`/api/staff/${id}`, { method: 'DELETE' });

    // StaffSchedulePanel.tsx
    const data = await apiFetch(`/api/staff/${staffId}/schedule`);

    await apiFetch(`/api/staff/${staffId}/schedule`, {
        method: 'PUT',
        body: JSON.stringify({ defaultSchedule: schedule }),
    });

    // Login.tsx

    const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
    });
}
/*
grupos por endpoint
 
# (5) /api/appointments
(1) MyAppointment.tsx
/api/appointments/${element._id}                     GET
 
(1) AppointmentQR.tsx
/api/appointments/${appointment._id}             PATCH

(1) SubmitButton.tsx
/api/appointments               POST

(2) AppointmentsPanel.tsx
/api/appointments/${id}     PATCH
/api/appointments/${id}     DELETE
 
# (3) /api/config
(1) DateSelector.tsx
/api/config                           GET

(2) StaffConfigPanel.tsx
/api/config                           GET
/api/config                           PUT

# (5) /api/services
(1) ServiceSelector.tsx
/api/services                        GET

(4) ServicePanel.tsx
/api/services                        GET
/api/services/${editingId}  PUT
/api/services                        POST
/api/services/${id}               DELETE

# (7) /api/staff
(1) useAvailability.ts
/api/staff/availability?date=${date}&duration=${duration}&serviceId=${serviceId}        GET

(1) AppointmentsPanel.tsx
/api/staff/appointments?requestNumber=${pageNumber}         GET

(3) staffManagementPanel.tsx
/api/staff/${editingId}             PUT
/api/staff                                   POST
/api/staff/${id}                          DELETE

(2) StaffSchedulePanel.tsx
/api/staff/${staffId}/schedule  GET
/api/staff/${staffId}/schedule  PUT

# (1)   /api/auth
/api/auth/login                           POST
*/