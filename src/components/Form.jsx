import { forwardRef } from "react";

const Form = forwardRef(function Form({ onSubmit, ...props }, ref) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };
  return <form ref={ref} onSubmit={handleSubmit} {...props} />;
});

export default Form;
