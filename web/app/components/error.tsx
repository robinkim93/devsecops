export const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
  <p role="alert" className="rounded border border-red-500/50 bg-red-500/10 px-4 py-3 text-center text-red-300">
    {message}
  </p>
);
