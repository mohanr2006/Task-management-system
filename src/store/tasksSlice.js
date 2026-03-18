import { createSlice } from '@reduxjs/toolkit';

const tasksSlice = createSlice({
    name: 'tasks',
    initialState: {
        items: [],
        loading: false,
        error: null,
    },
    reducers: {
        setTasks: (state, action) => {
            state.items = action.payload;
            state.loading = false;
        },
        setTasksLoading: (state, action) => {
            state.loading = action.payload;
        },
        setTasksError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        }
    },
});

export const { setTasks, setTasksLoading, setTasksError } = tasksSlice.actions;
export default tasksSlice.reducer;
