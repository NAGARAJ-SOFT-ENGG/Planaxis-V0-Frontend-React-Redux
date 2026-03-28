import { ClipLoader } from 'react-spinners';

export const Spinner = () => {
    return (
        <div className="flex justify-center items-center h-screen">
            <ClipLoader color="#36d7b7" loading={true} size={70} cssOverride={{
                borderWidth: '5px',
            }} />
        </div>
    );
};