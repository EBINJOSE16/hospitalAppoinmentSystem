import { useState } from "react";
import { Button, Form, InputGroup } from "react-bootstrap";
import { FaEye, FaEyeSlash } from "react-icons/fa6";

// Password field with a show/hide button. Takes the same props as Form.Control.
const PasswordInput = ({ feedback, ...props }) => {
  const [show, setShow] = useState(false);

  return (
    <InputGroup hasValidation>
      <Form.Control {...props} type={show ? "text" : "password"} />
      <Button
        variant="outline-secondary"
        className="password-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {show ? <FaEyeSlash /> : <FaEye />}
      </Button>
      {feedback && (
        <Form.Control.Feedback type="invalid">{feedback}</Form.Control.Feedback>
      )}
    </InputGroup>
  );
};

export default PasswordInput;
