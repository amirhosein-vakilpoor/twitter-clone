import React from "react";
import { ActivityBox, ActivityIcon } from "../styles/common";
import Icon from "../icon";

const Edit = (props) => {
    const { onClick } = props;

    const editPath = [
        "M3 17.25V21h3.75l11.06-11.06-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z",
    ];

    return (
        <>
            <ActivityBox
                hoverColor="rgb(29,161,242)"
                hoverBg="rgba(29,161,242,0.1)"
                onClick={onClick}
            >
                <ActivityIcon>
                    <Icon
                        viewBox="0 0 24 24"
                        d={editPath}
                        width="18.75px"
                        height="18.75px"
                        fill="rgb(101, 119, 134)"
                    />
                </ActivityIcon>
            </ActivityBox>
        </>
    );
};

export default Edit;
