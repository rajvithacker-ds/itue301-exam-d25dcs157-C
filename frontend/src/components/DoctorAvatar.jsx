import { doctorPhoto, initials } from "../utils/helpers";

// shows the doctor's photo, or coloured initials if there is no photo
function DoctorAvatar({ name, size = "" }) {
  const photo = doctorPhoto(name);
  if (photo) return <img className={"avatar photo " + size} src={photo} alt={name} />;
  return <span className={"avatar " + size}>{initials(name)}</span>;
}

export default DoctorAvatar;
