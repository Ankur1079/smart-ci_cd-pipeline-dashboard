import axios from "axios";

const API = "http://localhost:8000";

export const getRepositories = async () => {
    const { data } = await axios.get(`${API}/github/repos`);
    return data;
};

export const getDashboard = async (repo: string) => {
    const { data } = await axios.get(
        `${API}/github/${repo}/dashboard`
    );
    return data;
};

export const getWorkflowRuns = async (repo: string) => {
    const { data } = await axios.get(
        `${API}/github/${repo}/workflows`
    );
    return data;
};