import {useEffect, useState} from "react";
import Pfp from "../components/Pfp.tsx";
import settingsIcon from "../assets/sliders-icon.svg"
import logoutIcon from "../assets/logout.png"
import VerifyUser from "../features/VerifyUser.tsx";
import Logout from "../features/Logout.tsx";
import {useNavigate} from "react-router-dom";
//https://jasonwatmore.com/post/2020/02/01/react-fetch-http-post-request-examples



interface GroupData {
    id: number;
    name: string;
}

function Dashboard() {
    const [footerDisplay, setFooterDisplay] = useState("none");
    const [popupDisplay, setPopupDisplay] = useState("none");
    const [groupName, setGroupName] = useState("");
    const [groups, setGroups] = useState<GroupData[]>([]);
    const navigate = useNavigate();
    const data = VerifyUser();

    useEffect(() => {
        const load = async () => {
            const response = await fetch("/api/groups");
            if (!response.ok) return;
            setGroups(await response.json());
        };
        load();
    }, []);

    const SaveGroup = async () => {
        if (!groupName.trim()) return;
        const response = await fetch("/api/groups/create", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({name: groupName.trim()}),
        });
        if (!response.ok) {
            console.error("Nepodařilo se vytvořit skupinu");
            return;
        }
        const created: GroupData = await response.json();
        navigate(`/group/${created.id}`);
    };

    if (!data) {
        return <div className="mx-5 my-10">Načítání...</div>;
    }
    const user = data.display_name;
    const date = new Date().toLocaleDateString("cs-CZ");
    console.log(data);


    return (
        <>
            <div className={"mx-5 my-10"}>
                <div className={"flex flex-row justify-between items-center"}>
                    <div>
                        <span className={"text-gray-600 font-medium"}>{date}</span>
                        <h1 className={"text-gray-950 mt-0.3 text-2xl! w-fit!"}>Vítej {user}</h1>
                    </div>
                    <Pfp avatar={data.avatar_url} setDisplay={setFooterDisplay} />
                </div>


                <div className={"mt-5"}>
                    {groups.length === 0 ? (
                        <h2>Zatím nejsi v žádné skupině</h2>
                    ) : (
                        <>
                            <h2 className={"text-grafit font-bold mb-2"}>Moje skupiny</h2>
                            {groups.map((group) => (
                                <div key={group.id} onClick={() => navigate(`/group/${group.id}`)} className={"flex flex-row items-center border-b border-gray-300 py-3 active:bg-gray-300 select-none cursor-pointer"}>
                                    <div className={"w-12 h-12 rounded-md bg-grafit text-white font-bold text-xl flex items-center justify-center"}>
                                        {group.name.charAt(0).toUpperCase()}
                                    </div>
                                    <p className={"text-grafit font-bold text-lg ml-3"}>{group.name}</p>
                                </div>
                            ))}
                        </>
                    )}
                </div>
                <div>
                    <h2 className={"text-grafit font-bold my-10"}>Nadcházející akce</h2>
                </div>

                <div className={"flex flex-row items-center"}>
                    <div className={"flex text-grafit font-medium border-2 border-gray-500 w-15 h-15 rounded-sm items-center justify-center flex-col"}>
                        <p className={"text-center leading-none"}>PÁ</p>
                        <p className={"text-center leading-none"}>9</p>
                    </div>
                    <div className={"flex flex-col ml-3"}>
                        <p className={"font-bold"}>Koučing session</p>
                        <p className={"font-medium"}>LFL</p>
                    </div>
                    <div className={"flex flex-col ml-3 bg-lime-300 p-2 rounded-sm"}>
                        <p>Jdeš</p>
                    </div>

                </div>
                <section
                    className={"fixed inset-0 bg-black/50 z-50"}
                    style={{ display: popupDisplay }}
                    onClick={() => setPopupDisplay("none")}
                >
                    <div
                        className="bg-white p-2 pb-3 rounded-sm w-11/12 h-45 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={"flex row"}>
                            <p className={"text-grafit font-bold text-xl"}>Nová skupina</p>
                            <button
                                type={"button"}
                                onClick={() => setPopupDisplay("none")}
                                className="ml-auto border-2 w-12 h-12 rounded-lg border-gray-400 cursor-pointer flex items-center justify-center font-bold text-grafit"
                            >
                                X
                            </button>
                        </div>
                        <div className="flex flex-col flex-1">
                            <input
                                type={"text"}
                                name={"GroupName"}
                                id={"GroupName"}
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                placeholder={"Název skupiny"}
                                className="mt-2 w-full h-12 px-3 rounded-lg border-2 border-gray-400 bg-white text-grafit font-bold text-base placeholder:text-gray-500 focus:outline-none focus:border-grafit"
                            />
                            <button
                                type={"button"}
                                onClick={() => SaveGroup()}
                                className="mt-auto w-full h-12 rounded-lg bg-grafit text-white font-bold text-base cursor-pointer hover:opacity-90 active:opacity-80"
                            >
                                Potvrdit
                            </button>
                        </div>
                    </div>
                </section>
                <button onClick={()=> setPopupDisplay("block")} className={"bg-lime-400 p-3 rounded-sm mt-5"}>
                    Vytvořit skupinu
                </button>
                <section
                    className={"fixed inset-0 bg-black/50 justify-end z-50"}
                    style={{ display: footerDisplay }}
                    onClick={()=> setFooterDisplay("none")}
                >
                    <div className={"bg-white absolute w-full h-100 bottom-0 p-8 rounded border-t-2 border-black"} onClick={(e) => e.stopPropagation()}>
                        <div className={"flex flex-row justify-between items-center"}>
                            <Pfp avatar={data.avatar_url} />
                            <div>
                                <h3 className={"text-grafit font-bold text-lg"}>{data.display_name + " " + data.family_name}</h3>
                                <span className={"text-grafit text-sm"}>{data.email}</span>
                            </div>
                            <button
                                onClick={() => setFooterDisplay("none")}
                                className={"border-2 w-12 h-12 rounded-lg border-gray-400 cursor-pointer flex items-center justify-center font-bold text-grafit"}
                            >
                                X
                            </button>
                        </div>
                        <div className={"flex flex-row items-center border-t border-b border-gray-400 mt-5 py-3 active:bg-gray-300 select-none"} onClick={() => navigate("/settings")}>
                            <img src={settingsIcon} alt="Settings icon" className={"w-5 mr-5"}/>
                            <p className={"text-grafit font-bold text-xl"}>Nastavení</p>
                        </div>
                        <div className={"flex flex-row items-center border-b border-gray-400 py-3 active:bg-gray-300 select-none"} onClick={() => {Logout(); navigate("/")}}>
                            <img src={logoutIcon} alt="Settings icon" className={"w-5 mr-5"}/>
                            <p className={"text-grafit font-bold text-xl"}>Odhlásit se</p>
                        </div>


                    </div>
                </section>
            </div>
        </>
    )
}

export default Dashboard;