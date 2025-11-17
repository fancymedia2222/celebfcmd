import { useEffect, useState } from "react";

export default function Home() {

  let [processing, set_processing] = useState(false);
  let [dest, set_dest] = useState('');
  let [shortens, set_shortens] = useState([]);
  let [host, set_host] = useState('');
  let [protocol, set_protocol] = useState('');
  let [err_msg, set_err_msg] = useState('');

  useEffect(() => {
    let {host, protocol} = new URL(window.location.href);
    set_host(host);
    set_protocol(protocol);
  });

  async function shorten(event) {
    event.preventDefault();
    try {
      new URL(dest);
    } catch (error) {
      set_err_msg(error.message);
      return;
    }
    

    set_processing(true);
    fetch("/api/create-link", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ dest }),
    })
      .then((res) => res.json())
      .then((data: any) => {
        if (data.ok) {
          set_err_msg('');
          let shorten = { dest, slug: data.slug };
          set_shortens(old_values => [shorten, ...old_values]);
          set_dest('')
        } else {
          set_err_msg(data.message);
        }
        set_processing(false);
      })
      .catch((error) => {
        set_err_msg(error.message);
        set_processing(false);
      });
  }

  function copy(value) {

    navigator.clipboard.writeText(protocol + '//' + host + '/posts/' + value);
    let toast = document.querySelector(`[toast-id="${value}"]`);
    toast.classList.toggle("hidden");
    setTimeout(() => {
      toast.classList.toggle("hidden");
    }, 2000);
  }

  function is_empty(str) {
    return str == null || str.trim() == "";
  }

  return (
    <div data-theme="light" className="w-screen h-screen bg-zinc-50">
      <div
        className="w-screen h-screen md:w-[700px] p-4 mx-auto flex flex-col overflow-hidden"
      >
        <h1 className="mt-4 md:mt-8 text-4xl font-extrabold">URL Transformer</h1>
        <form onSubmit={shorten}>
          <input
            value={dest}
            onChange={(event) => {
              set_dest(event.target.value);
              set_err_msg('');
            }}
            placeholder="enter an url"
            className="input border-2 border-zinc-300 focus:border-zinc-800 
              outline-none focus:outline-none mt-8 w-full text-xl"
          />
          <button
            type="submit"
            className="btn bg-zinc-900 text-zinc-50 hover:bg-zinc-900 hover:text-zinc-50 w-full mt-4"
            disabled={is_empty(dest) || processing}
          >
            {processing ? "generating" : "generate"}
            {processing ? (
              <span className="loading loading-spinner"></span>
            ) : <></>}
          </button>
        </form>

        <p className="h-8 my-2 text-red-500">{err_msg}</p>

        {shortens.length >= 1 ? <>
          <h2 className="font-bold text-xl mt-4">Transformed Links</h2>
          <p className="mt-2 mb-4 text-zinc-500">[Click on each to copy]</p>
          <div className="mt-4 overflow-auto">
            {shortens.map(shorten => (
              <div
                key={shorten.slug}
                className="w-full border-b last:border-b-0 border-zinc-300 py-4 font-mono relative cursor-pointer"
                onClick={() => copy(shorten.slug)}
              >
                <div
                  toast-id={shorten.slug}
                  className="absolute hidden top-2 left-1/2 -translate-x-1/2 rounded bg-zinc-900 text-zinc-50 px-4 py-2"
                >
                  Copied!
                </div>
                <p className="break-all">{shorten.dest}</p>
                <p className="break-all">
                  <span className="text-3xl font-bold">→</span>
                  {protocol + '//' + host + '/posts/' + shorten.slug}
                </p>
              </div>
            ))}
          </div>
        </> : <></>}
      </div>
    </div >
  )
}
