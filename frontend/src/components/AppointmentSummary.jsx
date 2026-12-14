import { FaRegCalendar, FaRegClock, FaRegNoteSticky, FaUser } from "react-icons/fa6";
import { Avatar } from "./ui";
import { prettyDate } from "../constants/slots";

// The details of one appointment, used in the confirm popups
// (booking, cancelling, deleting): doctor, date, time, notes and,
// for admins, who booked it.
const AppointmentSummary = ({ doctor, date, slot, notes, bookedBy }) => (
  <div className="appt-summary">
    <div className="appt-summary-doctor">
      <Avatar name={doctor?.name} photo={doctor?.photo} size={44} />
      <div>
        <div className="fw-semibold">Dr. {doctor?.name || "Unknown doctor"}</div>
        {doctor?.department && <div className="small text-muted">{doctor.department}</div>}
      </div>
    </div>

    <ul className="appt-summary-list">
      {bookedBy && (
        <li>
          <FaUser />
          <span>
            {bookedBy.fullname || "Unknown"}
            {bookedBy.email && <span className="text-muted"> · {bookedBy.email}</span>}
          </span>
        </li>
      )}
      <li>
        <FaRegCalendar />
        <span>{prettyDate(date) || date}</span>
      </li>
      <li>
        <FaRegClock />
        <span>{slot}</span>
      </li>
      {notes && (
        <li>
          <FaRegNoteSticky />
          <span className="appt-summary-notes">{notes}</span>
        </li>
      )}
    </ul>
  </div>
);

export default AppointmentSummary;
