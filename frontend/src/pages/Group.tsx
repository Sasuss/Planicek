import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import ButtonLeft from "../components/ButtonLeft.tsx";

interface GroupData {
    id: number;
    name: string;
}

function GroupPage() {
    const {id} = useParams();
    const navigate = useNavigate();
    const [group, setGroup] = useState<GroupData | null>(null);

    useEffect(() => {
        const load = async () => {
            const response = await fetch(`/api/groups/${id}`);
            if (response.status === 401) {
                navigate("/");
                return;
            }
            if (!response.ok) {
                navigate("/dashboard");
                return;
            }
            setGroup(await response.json());
        };
        load();
    }, [id]);

    if (!group) {
        return <div className="mx-5 my-10">Načítání...</div>;
    }

    return (
        <div className="mx-5 my-10">
            <div className="flex items-center gap-3 mb-10">
                <div onClick={() => navigate("/dashboard")}>
                    <ButtonLeft />
                </div>
                <h1 className="text-grafit text-xl font-medium">{group.name}</h1>
            </div>

            <button className="bg-lime-400 p-3 rounded-sm">
                Pozvat členy
            </button>
        </div>
    );
}

export default GroupPage;
