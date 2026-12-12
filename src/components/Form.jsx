export default function Form({ onSubmit, ...props }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };
  return <form onSubmit={handleSubmit} {...props} />;
}
