import json, os, re, kaggle
from kagglesdk.kernels.types import kernels_api_service as T
U = os.environ["KAGGLE_KULLANICI"].strip(); api = kaggle.api
def show(o, d=0):
    if isinstance(o, dict): return {k: ("…" if re.search("source|blob|url|token|email|log$", k, re.I) and not isinstance(v, (int, dict)) else show(v, d + 1)) for k, v in o.items()}
    if isinstance(o, list): return [show(x) for x in o[:3]]
    return o if not isinstance(o, str) else o[:60]
with api.build_kaggle_client() as k:
    c = k.http_client() if callable(getattr(k, "http_client", None)) else k._http_client
    s = c._session; send = s.send
    def spy(r, **q):
        x = send(r, **q)
        try: print(r.method, r.url.split("?")[0], x.status_code, json.dumps(show(x.json()))[:1500])
        except Exception as e: print(r.method, r.url.split("?")[0], x.status_code, "json değil")
        return x
    s.send = spy; A = k.kernels.kernels_api_client
    for cls, fn in ((T.ApiGetKernelSessionStatusRequest, A.get_kernel_session_status), (T.ApiGetKernelRequest, A.get_kernel), (T.ApiListKernelSessionOutputRequest, A.list_kernel_session_output)):
        r = cls(); r.user_name = U; r.kernel_slug = "motiveshade-ses"
        try: fn(r)
        except Exception as e: print(fn.__name__, type(e).__name__, str(e)[:200])
    r = T.ApiListKernelsRequest(); r.user = U
    try: A.list_kernels(r)
    except Exception as e: print("list", type(e).__name__, str(e)[:200])
